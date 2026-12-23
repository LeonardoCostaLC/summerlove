begin;
select plan(33);

insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at)
values
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'cliente-rls@example.test', '', now()),
  ('10000000-0000-4000-8000-000000000002', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'admin-rls@example.test', '', now());

insert into public.summerlove_profiles (id, nome, papel)
values
  ('10000000-0000-4000-8000-000000000001', 'Cliente de teste', 'cliente'),
  ('10000000-0000-4000-8000-000000000002', 'Admin de teste', 'admin');

insert into public.summerlove_categorias (id, nome, slug, ordem, ativa)
values
  ('20000000-0000-4000-8000-000000000001', 'Categoria ativa teste', 'categoria-ativa-rls', 1, true),
  ('20000000-0000-4000-8000-000000000002', 'Categoria inativa teste', 'categoria-inativa-rls', 2, false);

insert into public.summerlove_produtos (id, categoria_id, nome, slug, preco_centavos, status)
values
  ('30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', 'Produto publicado teste', 'produto-publicado-rls', 1000, 'publicado'),
  ('30000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000001', 'Produto pausado teste', 'produto-pausado-rls', 1000, 'pausado');

insert into public.summerlove_produto_imagens (produto_id, caminho_storage, ordem, texto_alternativo)
values
  ('30000000-0000-4000-8000-000000000001', 'rls/publicado.webp', 1, 'Publicado'),
  ('30000000-0000-4000-8000-000000000002', 'rls/pausado.webp', 1, 'Pausado');

insert into public.summerlove_variacoes (produto_id, tamanho, sku, estoque, ativa)
values
  ('30000000-0000-4000-8000-000000000001', 'M', 'RLS-PUBLISHED-M', 2, true),
  ('30000000-0000-4000-8000-000000000001', 'G', 'RLS-PUBLISHED-G', 0, false),
  ('30000000-0000-4000-8000-000000000002', 'M', 'RLS-PAUSED-M', 2, true);

set local role anon;
select is((select count(*)::integer from public.summerlove_categorias), 1, 'visitor sees active categories only');
select is((select count(*)::integer from public.summerlove_produtos), 1, 'visitor sees published products only');
select is((select count(*)::integer from public.summerlove_produto_imagens), 1, 'visitor sees images only for published products');
select is((select count(*)::integer from public.summerlove_variacoes), 1, 'visitor sees active variations only for published products');
select throws_ok($$insert into public.summerlove_categorias (nome, slug) values ('Visitor write', 'visitor-write')$$, '42501', null, 'visitor cannot write catalog');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000001', true);
select is((select count(*)::integer from public.summerlove_profiles), 1, 'client sees own profile only');
select is((select count(*)::integer from public.summerlove_profiles where id = '10000000-0000-4000-8000-000000000002'), 0, 'client cannot read another profile');
select is((select papel from public.summerlove_profiles limit 1), 'cliente', 'client cannot read another role');
with alteracao as (
  update public.summerlove_profiles set papel = 'admin'
  where id = '10000000-0000-4000-8000-000000000001'
  returning id
) select is((select count(*)::integer from alteracao), 0, 'client cannot promote own role');
select throws_ok($$insert into public.summerlove_produtos (nome, slug, preco_centavos) values ('Client write', 'client-write', 1000)$$, '42501', null, 'client cannot write catalog');
select throws_ok($$insert into public.summerlove_categorias (nome, slug) values ('Client category', 'client-category')$$, '42501', null, 'client cannot create categories');
select throws_ok($$insert into public.summerlove_produto_imagens (produto_id, caminho_storage) values ('30000000-0000-4000-8000-000000000001', 'client.webp')$$, '42501', null, 'client cannot create product images');
select throws_ok($$insert into public.summerlove_variacoes (produto_id, tamanho, sku) values ('30000000-0000-4000-8000-000000000001', 'P', 'CLIENT-WRITE-P')$$, '42501', null, 'client cannot create variations');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000002', true);
select set_config('request.jwt.claims', '{"aal":"aal1"}', true);
select is(public.summerlove_is_admin(), false, 'admin requires MFA');
select throws_ok($$insert into public.summerlove_categorias (nome, slug) values ('Blocked', 'blocked')$$, '42501', null, 'no write before MFA');
select set_config('request.jwt.claims', '{"aal":"aal2"}', true);
select is((select count(*)::integer from public.summerlove_produtos), 2, 'admin sees unpublished products');
select lives_ok($$insert into public.summerlove_categorias (nome, slug) values ('Admin category', 'admin-category')$$, 'admin can create categories');
select lives_ok($$update public.summerlove_categorias set nome = 'Admin category updated' where slug = 'admin-category'$$, 'admin can update categories');
select lives_ok($$update public.summerlove_produtos set status = 'publicado' where slug = 'produto-pausado-rls'$$, 'admin can update products');
select lives_ok($$insert into public.summerlove_produtos (nome, slug, preco_centavos) values ('Admin product', 'admin-product', 1200)$$, 'admin can create products');
select lives_ok($$delete from public.summerlove_produtos where slug = 'admin-product'$$, 'admin can delete products');
select lives_ok($$insert into public.summerlove_produto_imagens (produto_id, caminho_storage, ordem) values ('30000000-0000-4000-8000-000000000001', 'admin-image.webp', 2)$$, 'admin can create product images');
select lives_ok($$update public.summerlove_produto_imagens set texto_alternativo = 'Imagem atualizada' where caminho_storage = 'admin-image.webp'$$, 'admin can update product images');
select lives_ok($$delete from public.summerlove_produto_imagens where caminho_storage = 'admin-image.webp'$$, 'admin can delete product images');
select lives_ok($$insert into public.summerlove_variacoes (produto_id, tamanho, cor, estoque) values ('30000000-0000-4000-8000-000000000001', null, null, 0)$$, 'admin can create a default variation with zero stock');
select throws_ok($$insert into public.summerlove_variacoes (produto_id, tamanho, cor, estoque) values ('30000000-0000-4000-8000-000000000001', 'P', null, -1)$$, '23514', null, 'negative stock is rejected');
select lives_ok($$insert into public.summerlove_variacoes (produto_id, tamanho, sku) values ('30000000-0000-4000-8000-000000000001', 'P', 'ADMIN-VARIATION-P')$$, 'admin can create variations');
select lives_ok($$update public.summerlove_variacoes set estoque = 4 where sku = 'ADMIN-VARIATION-P'$$, 'admin can update variations');
select lives_ok($$delete from public.summerlove_variacoes where sku = 'ADMIN-VARIATION-P'$$, 'admin can delete variations');
select lives_ok($$update public.summerlove_profiles set nome = 'Cliente atualizada pelo admin' where id = '10000000-0000-4000-8000-000000000001'$$, 'admin can update summerlove_profiles');
select lives_ok($$delete from public.summerlove_profiles where id = '10000000-0000-4000-8000-000000000001'$$, 'admin can delete summerlove_profiles');
select lives_ok($$insert into public.summerlove_profiles (id, nome, papel) values ('10000000-0000-4000-8000-000000000001', 'Cliente recriada pelo admin', 'cliente')$$, 'admin can create summerlove_profiles');
select lives_ok($$delete from public.summerlove_categorias where slug = 'admin-category'$$, 'admin can delete categories');

select * from finish();
rollback;
