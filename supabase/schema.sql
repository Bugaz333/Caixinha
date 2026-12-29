-- Rode este arquivo inteiro uma vez em: Supabase > SQL Editor > New query > Run

create table public.households (
  id uuid primary key default gen_random_uuid(),
  invite_code text not null unique default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  created_at timestamptz not null default now()
);

create table public.members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  household_id uuid not null references public.households(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 30)
);

-- Cada categoria guarda suas metas. Valores em centavos.
-- gasto = limite para gastar | reserva = quanto guardar | receita = entrada
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  kind text not null check (kind in ('gasto', 'reserva', 'receita')),
  goal_week bigint check (goal_week > 0),
  goal_month bigint check (goal_month > 0),
  goal_year bigint check (goal_year > 0),
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  unique (id, household_id)
);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  category_id uuid not null,
  amount_cents bigint not null check (amount_cents <> 0),  -- negativo = retirada da reserva
  happened_on date not null,
  note text check (char_length(note) <= 140),
  created_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now(),
  foreign key (category_id, household_id) references public.categories (id, household_id)
);
create index on public.transactions (household_id, happened_on);

-- Qual é a casa de quem está logado
create function public.my_household() returns uuid
language sql stable security definer set search_path = public as
$$ select household_id from members where user_id = auth.uid() $$;

create function public.create_household(p_name text) returns void
language plpgsql security definer set search_path = public as $$
declare h uuid;
begin
  if auth.uid() is null then raise exception 'Faça login primeiro'; end if;
  insert into households default values returning id into h;
  insert into members values (auth.uid(), h, trim(p_name));
  insert into categories (household_id, name, kind) values
    (h, 'Mercado', 'gasto'), (h, 'Carro', 'gasto'), (h, 'Lazer', 'gasto'),
    (h, 'Casa e contas', 'gasto'), (h, 'iFood', 'gasto'), (h, 'Imprevistos', 'gasto'),
    (h, 'Presente', 'gasto'), (h, 'Outros', 'gasto'),
    (h, 'Reserva de emergência', 'reserva'), (h, 'Viagem', 'reserva'),
    (h, 'Salário', 'receita'), (h, 'Renda extra', 'receita');
end $$;

-- Entra na casa do parceiro pelo código (no máximo 2 pessoas)
create function public.join_household(p_code text, p_name text) returns void
language plpgsql security definer set search_path = public as $$
declare h uuid;
begin
  if auth.uid() is null then raise exception 'Faça login primeiro'; end if;
  select id into h from households where invite_code = upper(trim(p_code)) for update;
  if h is null then raise exception 'Código não encontrado'; end if;
  if (select count(*) from members where household_id = h) >= 2 then
    raise exception 'Essa conta já tem duas pessoas';
  end if;
  insert into members values (auth.uid(), h, trim(p_name));
end $$;

-- Segurança: cada casal só enxerga os próprios dados
alter table public.households enable row level security;
alter table public.members enable row level security;
alter table public.categories enable row level security;
alter table public.transactions enable row level security;

create policy ver_casa on public.households for select using (id = public.my_household());
create policy ver_membros on public.members for select using (household_id = public.my_household());
create policy categorias on public.categories for all
  using (household_id = public.my_household()) with check (household_id = public.my_household());
create policy ler on public.transactions for select using (household_id = public.my_household());
create policy lancar on public.transactions for insert
  with check (household_id = public.my_household() and created_by = auth.uid());
create policy apagar on public.transactions for delete using (household_id = public.my_household());

-- Total acumulado de cada reserva (desde sempre)
create view public.reserve_totals with (security_invoker = true) as
  select t.category_id, sum(t.amount_cents)::bigint as total_cents
  from public.transactions t join public.categories c on c.id = t.category_id
  where c.kind = 'reserva'
  group by t.category_id;

revoke all on function public.create_household(text), public.join_household(text, text) from public, anon;
grant execute on function public.create_household(text), public.join_household(text, text) to authenticated;
grant select on public.households, public.members, public.reserve_totals to authenticated;
grant select, insert, update on public.categories to authenticated;
grant select, insert, delete on public.transactions to authenticated;
