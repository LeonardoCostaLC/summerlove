insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'summerlove-produto-imagens',
  'summerlove-produto-imagens',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']::text[]
)
on conflict (id) do nothing;

do $$
begin
  if not exists (
    select 1 from storage.buckets
    where id = 'summerlove-produto-imagens'
      and name = 'summerlove-produto-imagens'
      and public = false
      and file_size_limit = 5242880
      and allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']::text[]
  ) then
    raise exception 'Bucket summerlove-produto-imagens existe com configuração diferente.';
  end if;
end;
$$;

create or replace function public.summerlove_storage_upload_allowed(p_product_id uuid, p_name text)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  quantidade integer;
begin
  if not (select public.summerlove_is_admin()) then
    return false;
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_product_id::text, 0));
  if split_part(p_name, '/', 1) <> p_product_id::text
    or array_length(storage.foldername(p_name), 1) <> 1
    or not exists (select 1 from public.summerlove_produtos p where p.id = p_product_id) then
    return false;
  end if;
  select count(*) into quantidade
  from storage.objects o
  where o.bucket_id = 'summerlove-produto-imagens'
    and split_part(o.name, '/', 1) = p_product_id::text;
  return quantidade < 8;
end;
$$;
revoke all on function public.summerlove_storage_upload_allowed(uuid, text) from public, anon;
grant execute on function public.summerlove_storage_upload_allowed(uuid, text) to authenticated;

create policy "summerlove_imagens_read_published_or_admin"
on storage.objects for select to anon, authenticated
using (
  bucket_id = 'summerlove-produto-imagens'
  and (
    (select public.summerlove_is_admin())
    or exists (
      select 1
      from public.summerlove_produto_imagens i
      join public.summerlove_produtos p on p.id = i.produto_id
      where i.caminho_storage = storage.objects.name
        and p.status = 'publicado'
    )
  )
);

create policy "summerlove_imagens_admin_insert"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'summerlove-produto-imagens'
  and (select public.summerlove_is_admin())
  and (select public.summerlove_storage_upload_allowed(
    ((storage.foldername(storage.objects.name))[1])::uuid,
    storage.objects.name
  ))
);

create policy "summerlove_imagens_admin_delete"
on storage.objects for delete to authenticated
using (bucket_id = 'summerlove-produto-imagens' and (select public.summerlove_is_admin()));

create or replace function public.summerlove_limitar_imagens_produto()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  quantidade integer;
begin
  perform pg_advisory_xact_lock(hashtextextended(new.produto_id::text, 0));
  select count(*) into quantidade
  from public.summerlove_produto_imagens i
  where i.produto_id = new.produto_id and i.id <> coalesce(new.id, '00000000-0000-0000-0000-000000000000'::uuid);
  if quantidade >= 8 then
    raise exception 'O produto pode ter no máximo 8 imagens.' using errcode = '23514';
  end if;
  return new;
end;
$$;
revoke all on function public.summerlove_limitar_imagens_produto() from public, anon, authenticated;

create trigger summerlove_produto_imagens_limite
before insert or update of produto_id on public.summerlove_produto_imagens
for each row execute function public.summerlove_limitar_imagens_produto();
