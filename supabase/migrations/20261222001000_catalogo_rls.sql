create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and papel = 'admin'
  );
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to anon, authenticated;

alter table public.profiles enable row level security;
alter table public.categorias enable row level security;
alter table public.produtos enable row level security;
alter table public.produto_imagens enable row level security;
alter table public.variacoes enable row level security;

grant select on public.categorias, public.produtos, public.produto_imagens, public.variacoes
  to anon, authenticated;
grant select on public.profiles to authenticated;
grant insert, update, delete on public.profiles, public.categorias, public.produtos,
  public.produto_imagens, public.variacoes to authenticated;

create policy "profiles_select_own_or_admin"
on public.profiles for select to authenticated
using (id = (select auth.uid()) or (select public.is_admin()));

create policy "profiles_admin_manage"
on public.profiles for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy "categorias_read_active"
on public.categorias for select to anon, authenticated
using (ativa or (select public.is_admin()));

create policy "categorias_admin_manage"
on public.categorias for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy "produtos_read_published"
on public.produtos for select to anon, authenticated
using (status = 'publicado' or (select public.is_admin()));

create policy "produtos_admin_manage"
on public.produtos for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy "produto_imagens_read_published_parent"
on public.produto_imagens for select to anon, authenticated
using (
  exists (
    select 1
    from public.produtos p
    where p.id = produto_imagens.produto_id
      and p.status = 'publicado'
  )
  or (select public.is_admin())
);

create policy "produto_imagens_admin_manage"
on public.produto_imagens for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

create policy "variacoes_read_active_published_parent"
on public.variacoes for select to anon, authenticated
using (
  ativa
  and exists (
    select 1
    from public.produtos p
    where p.id = variacoes.produto_id
      and p.status = 'publicado'
  )
  or (select public.is_admin())
);

create policy "variacoes_admin_manage"
on public.variacoes for all to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));
