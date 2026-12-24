begin;
select plan(14);

select is(has_function_privilege('authenticated', 'public.summerlove_confirmar_pagamento(uuid,text,text,text)', 'EXECUTE'), true, 'authenticated can confirm payment');
select is(has_function_privilege('anon', 'public.summerlove_confirmar_pagamento(uuid,text,text,text)', 'EXECUTE'), false, 'anonymous cannot confirm payment');
select is(has_function_privilege('public', 'public.summerlove_confirmar_pagamento(uuid,text,text,text)', 'EXECUTE'), false, 'public cannot confirm payment');

insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at)
values ('15000000-0000-4000-8000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 't15@example.test', '', now());
insert into public.summerlove_categorias (id, nome, slug)
values ('25000000-0000-4000-8000-000000000001', 'Categoria T15', 'categoria-t15');
insert into public.summerlove_produtos (id, categoria_id, nome, slug, preco_centavos, status)
values ('35000000-0000-4000-8000-000000000001', '25000000-0000-4000-8000-000000000001', 'Vestido T15', 'vestido-t15', 19900, 'publicado');
insert into public.summerlove_variacoes (id, produto_id, tamanho, sku, estoque, ativa)
values ('45000000-0000-4000-8000-000000000001', '35000000-0000-4000-8000-000000000001', 'M', 'T15-TEST-M', 5, true);
insert into public.summerlove_regras_frete (uf, valor_centavos, prazo_minimo_dias, prazo_maximo_dias, ativa)
values ('ES', 900, 2, 5, true);
select set_config('request.jwt.claim.sub', '15000000-0000-4000-8000-000000000001', true);
select set_config('request.jwt.claim.role', 'authenticated', true);

select is(
  (public.summerlove_criar_pedido('chave-t15-1', jsonb_build_array(jsonb_build_object('variacao_id', (select id from public.summerlove_variacoes where sku='T15-TEST-M'), 'quantidade', 1)), 'ES', 'Cliente T15', 't15@example.test', null, '{"cep":"29000000","logradouro":"Rua do Sol","numero":"10","bairro":"Centro","cidade":"Vila Velha","uf":"ES"}'::jsonb)->>'status'),
  'aguardando_pagamento',
  'order created in pending payment status'
);

select is(
  (public.summerlove_confirmar_pagamento(
    (select id from public.summerlove_pedidos where chave_idempotencia='chave-t15-1'),
    'teste-provedor',
    'evento-aprovado-1',
    'aprovado'
  )->>'resultado'),
  'processado',
  'approved payment event is processed'
);

select is(
  (select status from public.summerlove_pedidos where chave_idempotencia='chave-t15-1'),
  'pago',
  'order marked as paid'
);

select is(
  (select status_pagamento_sessao from public.summerlove_pedidos where chave_idempotencia='chave-t15-1'),
  'confirmado',
  'payment session marked confirmed'
);

select is(
  (select estado from public.summerlove_reservas_estoque r
    join public.summerlove_pedidos o on o.id = r.pedido_id
    where o.chave_idempotencia='chave-t15-1' limit 1),
  'consumida',
  'active stock reservations consumed on approval'
);

select is(
  (public.summerlove_confirmar_pagamento(
    (select id from public.summerlove_pedidos where chave_idempotencia='chave-t15-1'),
    'teste-provedor',
    'evento-aprovado-2',
    'aprovado'
  )->>'resultado'),
  'ja_processado',
  'duplicate event id is idempotent'
);

select is(
  (select status from public.summerlove_pedidos where chave_idempotencia='chave-t15-1'),
  'pago',
  'order still paid after duplicate event'
);

select throws_ok(
  'select public.summerlove_confirmar_pagamento((select id from public.summerlove_pedidos where chave_idempotencia=''chave-t15-1''), ''outro-provedor'', ''evento-mismatch-1'', ''aprovado'')',
  '22023',
  'provedor_mismatch',
  'different provider is rejected'
);

select throws_ok(
  'select public.summerlove_confirmar_pagamento((select id from public.summerlove_pedidos where chave_idempotencia=''chave-t15-1''), ''teste-provedor'', ''evento-status-1'', ''pendente'')',
  '22023',
  'status_pagamento_invalido',
  'invalid payment status is rejected'
);

select throws_ok(
  'select public.summerlove_confirmar_pagamento(''00000000-0000-0000-0000-000000000000'', ''teste-provedor'', ''evento-falta-1'', ''aprovado'')',
  'P0002',
  'pedido_nao_encontrado',
  'unknown order is rejected'
);

select throws_ok(
  'select public.summerlove_confirmar_pagamento((select id from public.summerlove_pedidos where chave_idempotencia=''chave-t15-1''), ''teste-provedor'', '''', ''aprovado'')',
  '22023',
  'evento_id_obrigatorio',
  'empty event id is rejected'
);

select is(
  (public.summerlove_confirmar_pagamento(
    (select id from public.summerlove_pedidos where chave_idempotencia='chave-t15-1'),
    'teste-provedor',
    'evento-aprovado-3',
    'aprovado'
  )->>'resultado'),
  'ja_pago',
  'order already paid short-circuits'
);

select * from finish();
rollback;