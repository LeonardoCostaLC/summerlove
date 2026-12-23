create or replace function public.summerlove_is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(auth.jwt()->>'aal', '') = 'aal2' and exists (
    select 1
    from public.summerlove_profiles
    where id = (select auth.uid())
      and papel = 'admin'
  );
$$;

revoke all on function public.summerlove_is_admin() from public, anon;
grant execute on function public.summerlove_is_admin() to anon, authenticated;

alter table public.summerlove_profiles enable row level security;
alter table public.summerlove_categorias enable row level security;
alter table public.summerlove_produtos enable row level security;
alter table public.summerlove_produto_imagens enable row level security;
alter table public.summerlove_variacoes enable row level security;

grant select on public.summerlove_categorias, public.summerlove_produtos, public.summerlove_produto_imagens, public.summerlove_variacoes
  to anon, authenticated;
grant select on public.summerlove_profiles to authenticated;
grant insert, update, delete on public.summerlove_profiles, public.summerlove_categorias, public.summerlove_produtos,
  public.summerlove_produto_imagens, public.summerlove_variacoes to authenticated;

create policy "summerlove_profiles_select_own_or_admin"
on public.summerlove_profiles for select to authenticated
using (id = (select auth.uid()) or (select public.summerlove_is_admin()));

create policy "summerlove_profiles_admin_manage"
on public.summerlove_profiles for all to authenticated
using ((select public.summerlove_is_admin()))
with check ((select public.summerlove_is_admin()));

create policy "summerlove_categorias_read_active"
on public.summerlove_categorias for select to anon, authenticated
using (ativa or (select public.summerlove_is_admin()));

create policy "summerlove_categorias_admin_manage"
on public.summerlove_categorias for all to authenticated
using ((select public.summerlove_is_admin()))
with check ((select public.summerlove_is_admin()));

create policy "summerlove_produtos_read_published"
on public.summerlove_produtos for select to anon, authenticated
using (status = 'publicado' or (select public.summerlove_is_admin()));

create policy "summerlove_produtos_admin_manage"
on public.summerlove_produtos for all to authenticated
using ((select public.summerlove_is_admin()))
with check ((select public.summerlove_is_admin()));

create policy "summerlove_produto_imagens_read_published_parent"
on public.summerlove_produto_imagens for select to anon, authenticated
using (
  exists (
    select 1
    from public.summerlove_produtos p
    where p.id = summerlove_produto_imagens.produto_id
      and p.status = 'publicado'
  )
  or (select public.summerlove_is_admin())
);

create policy "summerlove_produto_imagens_admin_manage"
on public.summerlove_produto_imagens for all to authenticated
using ((select public.summerlove_is_admin()))
with check ((select public.summerlove_is_admin()));

create policy "summerlove_variacoes_read_active_published_parent"
on public.summerlove_variacoes for select to anon, authenticated
using (
  ativa
  and exists (
    select 1
    from public.summerlove_produtos p
    where p.id = summerlove_variacoes.produto_id
      and p.status = 'publicado'
  )
  or (select public.summerlove_is_admin())
);

create policy "summerlove_variacoes_admin_manage"
on public.summerlove_variacoes for all to authenticated
using ((select public.summerlove_is_admin()))
with check ((select public.summerlove_is_admin()));
