begin;
select plan(16);

select is(has_function_privilege('authenticated', 'public.summerlove_criar_pedido_com_consulta(text,jsonb,text,text,text,text,jsonb,text)', 'EXECUTE'), true, 'authenticated and anonymous sessions can use secured T13 create RPC');
select is(has_function_privilege('authenticated', 'public.summerlove_criar_pedido(text,jsonb,text,text,text,text,jsonb)', 'EXECUTE'), false, 'lower-level T12 RPC is not directly executable');
select is(has_function_privilege('anon', 'public.summerlove_criar_pedido_com_consulta(text,jsonb,text,text,text,text,jsonb,text)', 'EXECUTE'), false, 'unauthenticated anon role cannot create orders');
select is(has_function_privilege('authenticated', 'public.summerlove_consultar_pedido(text)', 'EXECUTE'), true, 'authenticated sessions can consult with bearer token');

insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at)
values ('13000000-0000-4000-8000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', null, '', null);
insert into public.summerlove_categorias (id, nome, slug)
values ('23000000-0000-4000-8000-000000000001', 'Categoria T13', 'categoria-t13');
insert into public.summerlove_produtos (id, categoria_id, nome, slug, preco_centavos, status)
values ('33000000-0000-4000-8000-000000000001', '23000000-0000-4000-8000-000000000001', 'Vestido T13', 'vestido-t13', 24900, 'publicado');
insert into public.summerlove_variacoes (id, produto_id, tamanho, sku, estoque, ativa)
values ('43000000-0000-4000-8000-000000000001', '33000000-0000-4000-8000-000000000001', 'M', 'T13-TEST-M', 8, true);
insert into public.summerlove_regras_frete (uf, valor_centavos, prazo_minimo_dias, prazo_maximo_dias, ativa)
values ('ES', 1000, 2, 5, true);
select set_config('request.jwt.claim.sub', '13000000-0000-4000-8000-000000000001', true);
select set_config('request.jwt.claims', '{"role":"authenticated","sub":"13000000-0000-4000-8000-000000000001","is_anonymous":true}', true);

select is((public.summerlove_criar_pedido_com_consulta(
  'chave-t13-guest-000001',
  jsonb_build_array(jsonb_build_object('variacao_id', '43000000-0000-4000-8000-000000000001', 'quantidade', 1)),
  'ES', 'Cliente T13', 'cliente@example.test', null,
  '{"cep":"29000000","logradouro":"Rua do Sol","numero":"10","bairro":"Centro","cidade":"Vila Velha","uf":"ES"}'::jsonb,
  '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef'
)->'order'->>'status'), 'aguardando_pagamento', 'anonymous JWT can create a secured guest order');
select is((select token_consulta_hash = encode(sha256(convert_to('0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef', 'UTF8')), 'hex')
  from public.summerlove_pedidos where chave_idempotencia like '%:chave-t13-guest-000001'), true, 'database stores only SHA-256 consultation token hash');
select is((public.summerlove_criar_pedido_com_consulta(
  'chave-t13-guest-000001', jsonb_build_array(jsonb_build_object('variacao_id', '43000000-0000-4000-8000-000000000001', 'quantidade', 1)),
  'ES', 'Cliente T13', 'cliente@example.test', null,
  '{"cep":"29000000","logradouro":"Rua do Sol","numero":"10","bairro":"Centro","cidade":"Vila Velha","uf":"ES"}'::jsonb,
  '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef'
)->>'consulta_token'), '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef', 'response returns the caller-held consultation token for safe retries');
select is((public.summerlove_criar_pedido_com_consulta(
  'chave-t13-guest-000001', jsonb_build_array(jsonb_build_object('variacao_id', '43000000-0000-4000-8000-000000000001', 'quantidade', 1)),
  'ES', 'Cliente T13', 'cliente@example.test', null,
  '{"cep":"29000000","logradouro":"Rua do Sol","numero":"10","bairro":"Centro","cidade":"Vila Velha","uf":"ES"}'::jsonb,
  '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef'
)->'order'->>'reutilizado'), 'true', 'same request and consultation token are retry-safe');
select throws_ok($$select public.summerlove_criar_pedido_com_consulta(
  'chave-t13-guest-000001', jsonb_build_array(jsonb_build_object('variacao_id', '43000000-0000-4000-8000-000000000001', 'quantidade', 1)),
  'ES', 'Cliente T13', 'cliente@example.test', null,
  '{"cep":"29000000","logradouro":"Rua do Sol","numero":"10","bairro":"Centro","cidade":"Vila Velha","uf":"ES"}'::jsonb,
  '1123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef')$$,
  '22023', 'consultation-token-mismatch', 'idempotent retries must retain the original consultation token');
select is((public.summerlove_consultar_pedido('0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef')->>'numero'),
  (select numero from public.summerlove_pedidos where chave_idempotencia like '%:chave-t13-guest-000001'), 'valid bearer token returns its order');
select is((public.summerlove_consultar_pedido('0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef') ? 'email_contato'), false, 'consultation response excludes contact PII');
select is(public.summerlove_consultar_pedido('ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff'), null, 'unknown bearer token does not reveal whether an order exists');
select throws_ok($$select public.summerlove_consultar_pedido('short')$$, '22023', 'invalid-consultation-token', 'consultation tokens must be 256-bit hex');

select is((public.summerlove_criar_pedido_com_consulta(
  'chave-t13-guest-000002', jsonb_build_array(jsonb_build_object('variacao_id', '43000000-0000-4000-8000-000000000001', 'quantidade', 1)),
  'ES', 'Cliente T13', 'cliente@example.test', null,
  '{"cep":"29000000","logradouro":"Rua do Sol","numero":"10","bairro":"Centro","cidade":"Vila Velha","uf":"ES"}'::jsonb,
  '1123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef'
)->'order'->>'status'), 'aguardando_pagamento', 'guest can create second order within limit');
select is((public.summerlove_criar_pedido_com_consulta(
  'chave-t13-guest-000003', jsonb_build_array(jsonb_build_object('variacao_id', '43000000-0000-4000-8000-000000000001', 'quantidade', 1)),
  'ES', 'Cliente T13', 'cliente@example.test', null,
  '{"cep":"29000000","logradouro":"Rua do Sol","numero":"10","bairro":"Centro","cidade":"Vila Velha","uf":"ES"}'::jsonb,
  '2123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef'
)->'order'->>'status'), 'aguardando_pagamento', 'guest can create third order within limit');
select throws_ok($$select public.summerlove_criar_pedido_com_consulta(
  'chave-t13-guest-000004', jsonb_build_array(jsonb_build_object('variacao_id', '43000000-0000-4000-8000-000000000001', 'quantidade', 1)),
  'ES', 'Cliente T13', 'cliente@example.test', null,
  '{"cep":"29000000","logradouro":"Rua do Sol","numero":"10","bairro":"Centro","cidade":"Vila Velha","uf":"ES"}'::jsonb,
  '3123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef')$$,
  'P0001', 'guest-order-rate-limited', 'guest identity cannot create more than three orders in one hour');

select * from finish();
rollback;
