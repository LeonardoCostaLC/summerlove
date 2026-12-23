begin;
select plan(24);
insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at)
values
('12000000-0000-4000-8000-000000000001','00000000-0000-0000-0000-000000000000','authenticated','authenticated','img-client@example.test','',now()),
('12000000-0000-4000-8000-000000000002','00000000-0000-0000-0000-000000000000','authenticated','authenticated','img-admin@example.test','',now());
insert into public.summerlove_profiles(id,nome,papel) values
('12000000-0000-4000-8000-000000000001','Cliente imagem','cliente'),
('12000000-0000-4000-8000-000000000002','Admin imagem','admin');
insert into public.summerlove_categorias(id,nome,slug) values ('22000000-0000-4000-8000-000000000001','Moda','moda-imagem');
insert into public.summerlove_produtos(id,categoria_id,nome,slug,preco_centavos,status) values
('32000000-0000-4000-8000-000000000001','22000000-0000-4000-8000-000000000001','Publicado','publicado-img',1000,'publicado'),
('32000000-0000-4000-8000-000000000002','22000000-0000-4000-8000-000000000001','Rascunho','rascunho-img',1000,'rascunho');
insert into public.summerlove_produto_imagens(produto_id,caminho_storage,ordem,texto_alternativo) values
('32000000-0000-4000-8000-000000000001','32000000-0000-4000-8000-000000000001/a.webp',0,'Publicado'),
('32000000-0000-4000-8000-000000000002','32000000-0000-4000-8000-000000000002/b.webp',0,'Rascunho');
insert into storage.objects(bucket_id,name) values
('summerlove-produto-imagens','32000000-0000-4000-8000-000000000001/a.webp'),
('summerlove-produto-imagens','32000000-0000-4000-8000-000000000002/b.webp');

select set_config('request.jwt.claims','{}',true);
select is((select public from storage.buckets where id='summerlove-produto-imagens'), false, 'bucket is private');
select is((select file_size_limit from storage.buckets where id='summerlove-produto-imagens'), 5242880::bigint, 'bucket enforces five MiB');
select is((select array_length(allowed_mime_types,1) from storage.buckets where id='summerlove-produto-imagens'), 3, 'bucket accepts three image mime types');
select is((select count(*)::integer from storage.buckets where id='summerlove-produto-imagens' and 'image/jpeg'=any(allowed_mime_types) and 'image/png'=any(allowed_mime_types) and 'image/webp'=any(allowed_mime_types)),1,'bucket allows JPG PNG and WebP');
select is((select count(*)::integer from storage.buckets where id='summerlove-produto-imagens' and not ('image/gif'=any(allowed_mime_types))),1,'bucket rejects GIF and other types');
set local role anon;
select is((select count(*)::integer from storage.objects), 1, 'visitor can sign only published product images');
select throws_ok($$insert into storage.objects(bucket_id,name) values ('summerlove-produto-imagens','32000000-0000-4000-8000-000000000001/new.webp')$$,'42501',null,'visitor cannot upload');
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','12000000-0000-4000-8000-000000000001',true);
select set_config('request.jwt.claims','{"aal":"aal2"}',true);
select is((select count(*)::integer from storage.objects),1,'customer still sees only published image');
select is(public.summerlove_storage_upload_allowed('32000000-0000-4000-8000-000000000001','32000000-0000-4000-8000-000000000001/probe.webp'),false,'customer cannot probe product storage quota');
select throws_ok($$insert into storage.objects(bucket_id,name) values ('summerlove-produto-imagens','32000000-0000-4000-8000-000000000001/client.webp')$$,'42501',null,'customer cannot upload');
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','12000000-0000-4000-8000-000000000002',true);
select set_config('request.jwt.claims','{"aal":"aal1"}',true);
select is(public.summerlove_is_admin(),false,'storage administration requires MFA');
select is(public.summerlove_storage_upload_allowed('32000000-0000-4000-8000-000000000001','32000000-0000-4000-8000-000000000001/probe.webp'),false,'AAL1 admin cannot probe or use storage quota');
select throws_ok($$insert into storage.objects(bucket_id,name) values ('summerlove-produto-imagens','32000000-0000-4000-8000-000000000001/blocked.webp')$$,'42501',null,'admin without MFA cannot upload');
select set_config('request.jwt.claims','{"aal":"aal2"}',true);
select is((select count(*)::integer from storage.objects),2,'admin can sign published and draft images');
select lives_ok($$insert into storage.objects(bucket_id,name) values ('summerlove-produto-imagens','32000000-0000-4000-8000-000000000001/admin.webp')$$,'admin can upload to a known product folder');
select throws_ok($$insert into storage.objects(bucket_id,name) values ('summerlove-produto-imagens','ffffffff-ffff-4fff-8fff-ffffffffffff/admin.webp')$$,'42501',null,'admin cannot upload outside a product folder');
select throws_ok($$insert into storage.objects(bucket_id,name) values ('summerlove-produto-imagens','32000000-0000-4000-8000-000000000001/nested/admin.webp')$$,'42501',null,'admin cannot upload to nested paths');
select lives_ok($$delete from storage.objects where name='32000000-0000-4000-8000-000000000001/admin.webp'$$,'admin can delete product file');
select lives_ok($$insert into storage.objects(bucket_id,name) select 'summerlove-produto-imagens','32000000-0000-4000-8000-000000000001/'||n||'.webp' from generate_series(1,7) n$$,'upload can fill product object quota');
select is((select count(*)::integer from storage.objects where bucket_id='summerlove-produto-imagens' and split_part(name,'/',1)='32000000-0000-4000-8000-000000000001'),8,'storage object count is eight');
select throws_ok($$insert into storage.objects(bucket_id,name) values ('summerlove-produto-imagens','32000000-0000-4000-8000-000000000001/9.webp')$$,'42501',null,'ninth stored object is rejected');
select lives_ok($$insert into public.summerlove_produto_imagens(produto_id,caminho_storage,ordem) select '32000000-0000-4000-8000-000000000001', '32000000-0000-4000-8000-000000000001/'||n||'.webp', n from generate_series(1,7) n$$,'product can store eight images');
select is((select count(*)::integer from public.summerlove_produto_imagens where produto_id='32000000-0000-4000-8000-000000000001'),8,'image count is eight');
select throws_ok($$insert into public.summerlove_produto_imagens(produto_id,caminho_storage,ordem) values ('32000000-0000-4000-8000-000000000001','32000000-0000-4000-8000-000000000001/9.webp',9)$$,'23514',null,'ninth product image is rejected');
select * from finish();
rollback;
