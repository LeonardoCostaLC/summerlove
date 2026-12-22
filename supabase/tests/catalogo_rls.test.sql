begin;
select plan(29);

insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at)
values
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'cliente-rls@example.test', '', now()),
  ('10000000-0000-4000-8000-000000000002', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'admin-rls@example.test', '', now());

insert into public.profiles (id, nome, papel)
values
  ('10000000-0000-4000-8000-000000000001', 'Cliente de teste', 'cliente'),
  ('10000000-0000-4000-8000-000000000002', 'Admin de teste', 'admin');

insert into public.categorias (id, nome, slug, ordem, ativa)
values
  ('20000000-0000-4000-8000-000000000001', 'Categoria ativa teste', 'categoria-ativa-rls', 1, true),
  ('20000000-0000-4000-8000-000000000002', 'Categoria inativa teste', 'categoria-inativa-rls', 2, false);

insert into public.produtos (id, categoria_id, nome, slug, preco_centavos, status)
values
  ('30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', 'Produto publicado teste', 'produto-publicado-rls', 1000, 'publicado'),
  ('30000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001', 'Produto pausado teste', 'produto-pausado-rls', 1000, 'pausado');

insert into public.produto_imagens (produto_id, caminho_storage, ordem, texto_alternativo)
values
  ('30000000-0000-4000-8000-000000000001', 'rls/publicado.webp', 1, 'Publicado'),
  ('30000000-0000-4000-8000-000000000002', 'rls/pausado.webp', 1, 'Pausado');

insert into public.variacoes (produto_id, tamanho, sku, estoque, ativa)
values
  ('30000000-0000-4000-8000-000000000001', 'M', 'RLS-PUBLISHED-M', 2, true),
  ('30000000-0000-4000-8000-000000000001', 'G', 'RLS-PUBLISHED-G', 0, false),
  ('30000000-0000-4000-8000-000000000002', 'M', 'RLS-PAUSED-M', 2, true);

set local role anon;
select is((select count(*)::integer from public.categorias), 1, 'visitor sees active categories only');
select is((select count(*)::integer from public.produtos), 1, 'visitor sees published products only');
select is((select count(*)::integer from public.produto_imagens), 1, 'visitor sees images only for published products');
select is((select count(*)::integer from public.variacoes), 1, 'visitor sees active variations only for published products');
select throws_ok($$insert into public.categorias (nome, slug) values ('Visitor write', 'visitor-write')$$, '42501', null, 'visitor cannot write catalog');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000001', true);
select is((select count(*)::integer from public.profiles), 1, 'client sees own profile only');
select is((select count(*)::integer from public.profiles where id = '10000000-0000-4000-8000-000000000002'), 0, 'client cannot read another profile');
select is((select papel from public.profiles limit 1), 'cliente', 'client cannot read another role');
select is((with alteracao as (
  update public.profiles set papel = 'admin'
  where id = '10000000-0000-4000-8000-000000000001'
  returning id
) select count(*)::integer from alteracao), 0, 'client cannot promote own role');
select throws_ok($$insert into public.produtos (nome, slug, preco_centavos) values ('Client write', 'client-write', 1000)$$, '42501', null, 'client cannot write catalog');
select throws_ok($$insert into public.categorias (nome, slug) values ('Client category', 'client-category')$$, '42501', null, 'client cannot create categories');
select throws_ok($$insert into public.produto_imagens (produto_id, caminho_storage) values ('30000000-0000-4000-8000-000000000001', 'client.webp')$$, '42501', null, 'client cannot create product images');
select throws_ok($$insert into public.variacoes (produto_id, tamanho, sku) values ('30000000-0000-4000-8000-000000000001', 'P', 'CLIENT-WRITE-P')$$, '42501', null, 'client cannot create variations');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000002', true);
select is((select count(*)::integer from public.produtos), 2, 'admin sees unpublished products');
select lives_ok($$insert into public.categorias (nome, slug) values ('Admin category', 'admin-category')$$, 'admin can create categories');
select lives_ok($$update public.categorias set nome = 'Admin category updated' where slug = 'admin-category'$$, 'admin can update categories');
select lives_ok($$update public.produtos set status = 'publicado' where slug = 'produto-pausado-rls'$$, 'admin can update products');
select lives_ok($$insert into public.produtos (nome, slug, preco_centavos) values ('Admin product', 'admin-product', 1200)$$, 'admin can create products');
select lives_ok($$delete from public.produtos where slug = 'admin-product'$$, 'admin can delete products');
select lives_ok($$insert into public.produto_imagens (produto_id, caminho_storage, ordem) values ('30000000-0000-4000-8000-000000000001', 'admin-image.webp', 2)$$, 'admin can create product images');
select lives_ok($$update public.produto_imagens set texto_alternativo = 'Imagem atualizada' where caminho_storage = 'admin-image.webp'$$, 'admin can update product images');
select lives_ok($$delete from public.produto_imagens where caminho_storage = 'admin-image.webp'$$, 'admin can delete product images');
select lives_ok($$insert into public.variacoes (produto_id, tamanho, sku) values ('30000000-0000-4000-8000-000000000001', 'P', 'ADMIN-VARIATION-P')$$, 'admin can create variations');
select lives_ok($$update public.variacoes set estoque = 4 where sku = 'ADMIN-VARIATION-P'$$, 'admin can update variations');
select lives_ok($$delete from public.variacoes where sku = 'ADMIN-VARIATION-P'$$, 'admin can delete variations');
select lives_ok($$update public.profiles set nome = 'Cliente atualizada pelo admin' where id = '10000000-0000-4000-8000-000000000001'$$, 'admin can update profiles');
select lives_ok($$delete from public.profiles where id = '10000000-0000-4000-8000-000000000001'$$, 'admin can delete profiles');
select lives_ok($$insert into public.profiles (id, nome, papel) values ('10000000-0000-4000-8000-000000000001', 'Cliente recriada pelo admin', 'cliente')$$, 'admin can create profiles');
select lives_ok($$delete from public.categorias where slug = 'admin-category'$$, 'admin can delete categories');

select * from finish();
rollback;
