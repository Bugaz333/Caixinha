-- Rode depois do schema.sql (SQL Editor > New query > Run). Pode rodar mais de uma vez.
-- Valores em centavos: a partir de quanto guardado o porquinho fica médio e gordinho.
alter table public.households
  add column if not exists pig_medium bigint not null default 100000,
  add column if not exists pig_fat bigint not null default 500000;

create or replace function public.set_pig(p_medium bigint, p_fat bigint) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_medium is null or p_fat is null or p_medium <= 0 or p_fat <= p_medium then
    raise exception 'O gordinho precisa ser maior que o médio';
  end if;
  update households set pig_medium = p_medium, pig_fat = p_fat where id = my_household();
end $$;

revoke all on function public.set_pig(bigint, bigint) from public, anon;
grant execute on function public.set_pig(bigint, bigint) to authenticated;
