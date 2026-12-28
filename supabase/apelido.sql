-- Rode depois do porquinho.sql. Permite cada pessoa mudar o próprio apelido.
create or replace function public.set_name(p_name text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if char_length(trim(coalesce(p_name, ''))) not between 1 and 30 then
    raise exception 'O nome precisa ter de 1 a 30 letras';
  end if;
  update members set display_name = trim(p_name) where user_id = auth.uid();
end $$;
revoke all on function public.set_name(text) from public, anon;
grant execute on function public.set_name(text) to authenticated;
