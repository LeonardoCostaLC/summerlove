begin;
select plan(12);

select is(has_function_privilege('authenticated', 'public.summerlove_iniciar_pagamento(uuid,text)', 'EXECUTE'), true, 'authenticated can start a payment session');
select is(has_function_privilege('anon', 'public.summerlove_iniciar_pagamento(uuid,text)', 'EXECUTE'), false, 'anonymous cannot start a payment session');
select is(has_function_privilege('public', 'public.summerlove_iniciar_pagamento(uuid,text)', 'EXECUTE'), false, 'public cannot start a payment session');

insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at)
values ('14000000-0000-4000-8000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 't14@example.test', '', now());
insert into public.summerlove_categorias (id, nome, slug)
values ('24000000-0000-4000-8000-000000000001', 'Categoria T14', 'categoria-t14');
insert into public.summerlove_produtos (id, categoria_id, nome, slug, preco_centavos, status)
values ('34000000-0000-4000-8000-000000000001', '24000000-0000-4000-8000-000000000001', 'Vestido T14', 'vestido-t14', 19900, 'publicado');
insert into public.summerlove_variacoes (id, produto_id, tamanho, sku, estoque, ativa)
values ('44000000-0000-4000-8000-000000000001', '34000000-0000-4000-8000-000000000001', 'M', 'T14-TEST-M', 5, true);
insert into public.summerlove_regras_frete (uf, valor_centavos, prazo_minimo_dias, prazo_maximo_dias, ativa)
values ('ES', 900, 2, 5, true);
select set_config('request.jwt.claim.sub', '14000000-0000-4000-8000-000000000001', true);
select set_config('request.jwt.claim.role', 'authenticated', true);

select is(
  (public.summerlove_criar_pedido('chave-t14-1', jsonb_build_array(jsonb_build_object('variacao_id', (select id from public.summerlove_variacoes where sku='T14-TEST-M'), 'quantidade', 1)), 'ES', 'Cliente T14', 't14@example.test', null, '{"cep":"29000000","logradouro":"Rua do Sol","numero":"10","bairro":"Centro","cidade":"Vila Velha","uf":"ES"}'::jsonb)->>'status'),
  'aguardando_pagamento',
  'order created in pending payment status'
);

select is(
  (public.summerlove_iniciar_pagamento(
    (select id from public.summerlove_pedidos where chave_idempotencia='chave-t14-1'),
    'teste-provedor'
  )->>'url_redirect'),
  'https://sandbox.provedor-pagamento.test/pagamento/' || (public.summerlove_iniciar_pagamento(
    (select id from public.summerlove_pedidos where chave_idempotencia='chave-t14-1'),
    'teste-provedor'
  )->>'url_redirect'),
  'payment session returns a redirect url'
);

select is(
  (select provedor_pagamento from public.summerlove_pedidos where chave_idempotencia='chave-t14-1'),
  'teste-provedor',
  'order stores the provider'
);

select is(
  (select pagamento_externo_id from public.summerlove_pedidos where chave_idempotencia='chave-t14-1'),
  (public.summerlove_iniciar_pagamento(
    (select id from public.summerlove_pedidos where chave_idempotencia='chave-t14-1'),
    'teste-provedor'
  )->>'pagamento_externo_id'),
  'order stores the external payment id'
);

select is(
  (select status_pagamento_sessao from public.summerlove_pedidos where chave_idempotencia='chave-t14-1'),
  'pendente',
  'payment session starts pending'
);

select throws_ok(
  'select public.summerlove_iniciar_pagamento((select id from public.summerlove_pedidos where chave_idempotencia=''chave-t14-1''), ''outro-provedor'')',
  '22023',
  'provedor_mismatch',
  'different provider is rejected'
);

select throws_ok(
  'select public.summerlove_iniciar_pagamento((select id from public.summerlove_pedidos where chave_idempotencia=''chave-t14-1''), ''invalid provider!'')',
  '22023',
  'invalid-provider',
  'invalid provider is rejected'
);

select throws_ok(
  'select public.summerlove_iniciar_pagamento(''00000000-0000-0000-0000-000000000000'', ''teste-provedor'')',
  'P0002',
  'pedido_not_found',
  'unknown order is rejected'
);

select is(
  (public.summerlove_iniciar_pagamento(
    (select id from public.summerlove_pedidos where chave_idempotencia='chave-t14-1'),
    'teste-provedor'
  )->>'status_pagamento_sessao'),
  'pendente',
  'payment session stays pending before confirmation'
);

select * from finish();
rollback;