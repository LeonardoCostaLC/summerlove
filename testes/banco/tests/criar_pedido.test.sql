begin;
select plan(21);

select is(has_function_privilege('authenticated', 'public.summerlove_criar_pedido(text,jsonb,text,text,text,text,jsonb)', 'EXECUTE'), false, 'authenticated users cannot bypass T13 order safeguards');
select is(has_function_privilege('anon', 'public.summerlove_criar_pedido(text,jsonb,text,text,text,text,jsonb)', 'EXECUTE'), false, 'anonymous users cannot invoke trusted order RPC');

insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at)
values ('12000000-0000-4000-8000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 't12@example.test', '', now());
insert into public.summerlove_categorias (id, nome, slug)
values ('22000000-0000-4000-8000-000000000001', 'Categoria T12', 'categoria-t12');
insert into public.summerlove_produtos (id, categoria_id, nome, slug, preco_centavos, status)
values ('32000000-0000-4000-8000-000000000001', '22000000-0000-4000-8000-000000000001', 'Vestido T12', 'vestido-t12', 18990, 'publicado');
insert into public.summerlove_variacoes (id, produto_id, tamanho, sku, estoque, ativa)
values ('42000000-0000-4000-8000-000000000001', '32000000-0000-4000-8000-000000000001', 'M', 'T12-TEST-M', 5, true);
insert into public.summerlove_regras_frete (uf, valor_centavos, prazo_minimo_dias, prazo_maximo_dias, ativa)
values ('ES', 900, 2, 5, true);
select set_config('request.jwt.claim.sub', '', true);
select set_config('request.jwt.claims', '{"role":"anon"}', true);
select throws_ok($$select public.summerlove_criar_pedido('chave-t12-no-auth-0001', null, 'ES', 'Cliente T12', null, null, '{"uf":"ES"}'::jsonb)$$, '28000', 'auth-required', 'RPC requires an authenticated customer');
select set_config('request.jwt.claim.sub', '12000000-0000-4000-8000-000000000001', true);
select set_config('request.jwt.claims', '{"role":"authenticated","sub":"12000000-0000-4000-8000-000000000001"}', true);

select is((public.summerlove_criar_pedido(
  'chave-t12-pedido-000001',
  jsonb_build_array(jsonb_build_object('variacao_id', (select id from public.summerlove_variacoes where sku = 'T12-TEST-M'), 'quantidade', 2)),
  'ES', 'Cliente T12', 't12@example.test', '5511999999999', '{"cep":"29000000","logradouro":"Rua do Sol","numero":"10","bairro":"Centro","cidade":"Vila Velha","uf":"ES","complemento":""}'::jsonb
)->>'status'), 'aguardando_pagamento', 'creates a pending order');
select throws_ok($$select public.summerlove_criar_pedido('chave-t12-no-contact-channel', jsonb_build_array(jsonb_build_object('variacao_id', (select id from public.summerlove_variacoes where sku='T12-TEST-M'), 'quantidade', 1)), 'ES', 'Cliente T12', null, '   ', '{"cep":"29000000","logradouro":"Rua do Sol","numero":"10","bairro":"Centro","cidade":"Vila Velha","uf":"ES"}'::jsonb)$$, '22023', 'invalid-contact-channel', 'requires either email or phone');
select throws_ok($$select public.summerlove_criar_pedido('chave-t12-invalid-email', jsonb_build_array(jsonb_build_object('variacao_id', (select id from public.summerlove_variacoes where sku='T12-TEST-M'), 'quantidade', 1)), 'ES', 'Cliente T12', 'invalido', null, '{"cep":"29000000","logradouro":"Rua do Sol","numero":"10","bairro":"Centro","cidade":"Vila Velha","uf":"ES"}'::jsonb)$$, '22023', 'invalid-contact-email', 'rejects malformed nonempty email');
select throws_ok($$select public.summerlove_criar_pedido('chave-t12-invalid-phone', jsonb_build_array(jsonb_build_object('variacao_id', (select id from public.summerlove_variacoes where sku='T12-TEST-M'), 'quantidade', 1)), 'ES', 'Cliente T12', null, '(11) 123-4567', '{"cep":"29000000","logradouro":"Rua do Sol","numero":"10","bairro":"Centro","cidade":"Vila Velha","uf":"ES"}'::jsonb)$$, '22023', 'invalid-contact-phone', 'rejects phone outside 10 to 13 digits');
select is((public.summerlove_criar_pedido('chave-t12-phone-only', jsonb_build_array(jsonb_build_object('variacao_id', (select id from public.summerlove_variacoes where sku='T12-TEST-M'), 'quantidade', 1)), 'ES', 'Cliente T12', null, '5511999999999', '{"cep":"29000000","logradouro":"Rua do Sol","numero":"10","bairro":"Centro","cidade":"Vila Velha","uf":"ES"}'::jsonb)->>'status'), 'aguardando_pagamento', 'phone is a sufficient contact channel');
select throws_ok($$select public.summerlove_criar_pedido('chave-t12-address-required', jsonb_build_array(jsonb_build_object('variacao_id', (select id from public.summerlove_variacoes where sku='T12-TEST-M'), 'quantidade', 1)), 'ES', 'Cliente T12', null, '5511999999999', '{"cep":"29000000","logradouro":"Rua do Sol","numero":"10","bairro":"Centro","uf":"ES"}'::jsonb)$$, '22023', 'invalid-address', 'requires city and core address fields');
select is((select subtotal_centavos from public.summerlove_pedidos where chave_idempotencia like '%:chave-t12-pedido-000001'), 37980, 'subtotal uses current database price');
select is((select frete_centavos from public.summerlove_pedidos where chave_idempotencia like '%:chave-t12-pedido-000001'), 900, 'freight uses active UF rule');
select is((select count(*)::integer from public.summerlove_pedido_itens i join public.summerlove_pedidos p on p.id=i.pedido_id where p.chave_idempotencia like '%:chave-t12-pedido-000001' and i.produto_nome='Vestido T12' and i.preco_unitario_centavos=18990), 1, 'writes item snapshots');
select is((select count(*)::integer from public.summerlove_reservas_estoque r join public.summerlove_pedidos p on p.id=r.pedido_id where p.chave_idempotencia like '%:chave-t12-pedido-000001' and r.quantidade=2 and r.expira_em > now() and r.expira_em <= now() + interval '16 minutes'), 1, 'reserves inventory for fifteen minutes');
select is((public.summerlove_criar_pedido(
  'chave-t12-pedido-000001',
  jsonb_build_array(jsonb_build_object('variacao_id', (select id from public.summerlove_variacoes where sku = 'T12-TEST-M'), 'quantidade', 2)),
  'ES', 'Cliente T12', 't12@example.test', '5511999999999', '{"cep":"29000000","logradouro":"Rua do Sol","numero":"10","bairro":"Centro","cidade":"Vila Velha","uf":"ES","complemento":""}'::jsonb
)->>'reutilizado'), 'true', 'same idempotency request reuses order');
select throws_ok($$select public.summerlove_criar_pedido('chave-t12-pedido-000001', jsonb_build_array(jsonb_build_object('variacao_id', (select id from public.summerlove_variacoes where sku='T12-TEST-M'), 'quantidade', 1)), 'ES', 'Cliente T12', null, '5511999999999', '{"cep":"29000000","logradouro":"Rua do Sol","numero":"10","bairro":"Centro","cidade":"Vila Velha","uf":"ES"}'::jsonb)$$, '22023', 'idempotency-key-reused', 'rejects key reused with a different request');
select throws_ok($$select public.summerlove_criar_pedido('chave-t12-pedido-000002', jsonb_build_array(jsonb_build_object('variacao_id', (select id from public.summerlove_variacoes where sku='T12-TEST-M'), 'quantidade', 4)), 'ES', 'Cliente T12', null, '5511999999999', '{"cep":"29000000","logradouro":"Rua do Sol","numero":"10","bairro":"Centro","cidade":"Vila Velha","uf":"ES"}'::jsonb)$$, 'P0001', 'insufficient-stock', 'does not oversell active reservations');
update public.summerlove_reservas_estoque set expira_em = now() - interval '1 second';
select is((public.summerlove_criar_pedido('chave-t12-pedido-000004', jsonb_build_array(jsonb_build_object('variacao_id', (select id from public.summerlove_variacoes where sku='T12-TEST-M'), 'quantidade', 4)), 'ES', 'Cliente T12', null, '5511999999999', '{"cep":"29000000","logradouro":"Rua do Sol","numero":"10","bairro":"Centro","cidade":"Vila Velha","uf":"ES"}'::jsonb)->>'status'), 'aguardando_pagamento', 'expired reservation releases availability');
select is((select count(*)::integer from public.summerlove_reservas_estoque where estado='ativa' and expira_em > now()), 1, 'new reservation replaces expired availability hold');
select throws_ok($$select public.summerlove_criar_pedido('chave-t12-pedido-000003', jsonb_build_array(jsonb_build_object('variacao_id', (select id from public.summerlove_variacoes where sku='T12-TEST-M'), 'quantidade', 1)), 'ES', 'Cliente T12', null, '5511999999999', '{"cep":"29000000","logradouro":"Rua do Sol","numero":"10","bairro":"Centro","cidade":"Vila Velha","uf":"RJ"}'::jsonb)$$, '22023', 'shipping-state-mismatch', 'rejects state mismatch between quote and address');
select is((public.summerlove_criar_pedido('chave-t12-expired-retry', jsonb_build_array(jsonb_build_object('variacao_id', (select id from public.summerlove_variacoes where sku='T12-TEST-M'), 'quantidade', 1)), 'ES', 'Cliente T12', 't12@example.test', null, '{"cep":"29000000","logradouro":"Rua do Sol","numero":"10","bairro":"Centro","cidade":"Vila Velha","uf":"ES"}'::jsonb)->>'status'), 'aguardando_pagamento', 'creates order for expiry retry test');
update public.summerlove_pedidos set expira_em = now() - interval '1 second'
where chave_idempotencia like '%:chave-t12-expired-retry';
select is((public.summerlove_criar_pedido('chave-t12-expired-retry', jsonb_build_array(jsonb_build_object('variacao_id', (select id from public.summerlove_variacoes where sku='T12-TEST-M'), 'quantidade', 1)), 'ES', 'Cliente T12', 't12@example.test', null, '{"cep":"29000000","logradouro":"Rua do Sol","numero":"10","bairro":"Centro","cidade":"Vila Velha","uf":"ES"}'::jsonb)->>'status'), 'expirado', 'idempotent retry marks expired pending order expired');

select * from finish();
rollback;
