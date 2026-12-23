begin;
select plan(19);

insert into auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at)
values
  ('11000000-0000-4000-8000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'cliente-pedido@example.test', '', now()),
  ('11000000-0000-4000-8000-000000000002', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'admin-pedido@example.test', '', now());

insert into public.summerlove_profiles (id, nome, papel)
values
  ('11000000-0000-4000-8000-000000000001', 'Cliente de teste', 'cliente'),
  ('11000000-0000-4000-8000-000000000002', 'Admin de teste', 'admin');

insert into public.summerlove_categorias (id, nome, slug)
values ('21000000-0000-4000-8000-000000000001', 'Vestidos de teste', 'vestidos-pedidos');

insert into public.summerlove_produtos (id, categoria_id, nome, slug, preco_centavos, status)
values ('31000000-0000-4000-8000-000000000001', '21000000-0000-4000-8000-000000000001', 'Vestido Histórico', 'vestido-historico-pedido', 18990, 'publicado');

insert into public.summerlove_variacoes (id, produto_id, tamanho, estoque)
values ('41000000-0000-4000-8000-000000000001', '31000000-0000-4000-8000-000000000001', 'M', 3);

insert into public.summerlove_regras_frete (uf, valor_centavos, prazo_minimo_dias, prazo_maximo_dias, ativa)
values ('ES', 0, 1, 3, true), ('RJ', 1200, 2, 6, false);

insert into public.summerlove_pedidos (
  id, numero, cliente_id, chave_idempotencia, subtotal_centavos, frete_centavos, total_centavos,
  nome_contato, endereco_entrega
)
values
  ('51000000-0000-4000-8000-000000000001', 'SL-TESTE-0001', '11000000-0000-4000-8000-000000000001', 'pedido-idempotencia-1', 18990, 0, 18990, 'Cliente de teste', '{"uf":"ES"}'),
  ('51000000-0000-4000-8000-000000000002', 'SL-TESTE-0002', '11000000-0000-4000-8000-000000000002', 'pedido-idempotencia-2', 18990, 1200, 20190, 'Admin de teste', '{"uf":"RJ"}');

insert into public.summerlove_pedido_itens (
  pedido_id, variacao_id, quantidade, produto_nome, variacao_tamanho, preco_unitario_centavos
)
values
  ('51000000-0000-4000-8000-000000000001', '41000000-0000-4000-8000-000000000001', 1, 'Vestido Histórico', 'M', 18990),
  ('51000000-0000-4000-8000-000000000002', '41000000-0000-4000-8000-000000000001', 1, 'Vestido Histórico', 'M', 18990);

update public.summerlove_produtos
set nome = 'Vestido Atualizado', preco_centavos = 24990
where id = '31000000-0000-4000-8000-000000000001';

select is((select produto_nome from public.summerlove_pedido_itens where pedido_id = '51000000-0000-4000-8000-000000000001'), 'Vestido Histórico', 'order item keeps the product name snapshot');
select is((select preco_unitario_centavos from public.summerlove_pedido_itens where pedido_id = '51000000-0000-4000-8000-000000000001'), 18990, 'order item keeps the unit price snapshot');
select throws_ok($$insert into public.summerlove_pedidos (numero, chave_idempotencia, subtotal_centavos, frete_centavos, total_centavos) values ('SL-BAD', 'pedido-bad-total', 1000, 500, 1000)$$, '23514', null, 'order total must match subtotal and freight');
select throws_ok($$insert into public.summerlove_regras_frete (uf, valor_centavos, prazo_minimo_dias, prazo_maximo_dias) values ('SP', -1, 1, 3)$$, '23514', null, 'freight cannot be negative');
select throws_ok($$insert into public.summerlove_regras_frete (uf, valor_centavos, prazo_minimo_dias, prazo_maximo_dias) values ('ZZ', 100, 1, 3)$$, '23514', null, 'freight must use a valid Brazilian state code');
select throws_ok($$insert into public.summerlove_regras_frete (uf, valor_centavos, prazo_minimo_dias, prazo_maximo_dias) values ('SP', 100, 4, 3)$$, '23514', null, 'maximum freight time cannot be below minimum');
select throws_ok($$insert into public.summerlove_pedidos (numero, chave_idempotencia, subtotal_centavos, frete_centavos, total_centavos) values ('SL-TESTE-0003', 'pedido-idempotencia-1', 0, 0, 0)$$, '23505', null, 'idempotency key must be unique');
select throws_ok($$insert into public.summerlove_pedidos (numero, chave_idempotencia, subtotal_centavos, frete_centavos, total_centavos) values ('SL-TESTE-0001', 'pedido-idempotencia-3', 0, 0, 0)$$, '23505', null, 'order number must be unique');

select set_config('request.jwt.claims', '{}', true);
set local role anon;
select is((select count(*)::integer from public.summerlove_regras_frete), 1, 'visitor sees active freight rules only');
select throws_ok($$select * from public.summerlove_pedidos$$, '42501', null, 'visitor cannot read orders');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub', '11000000-0000-4000-8000-000000000001', true);
select set_config('request.jwt.claims', '{"aal":"aal2"}', true);
select is((select count(*)::integer from public.summerlove_pedidos), 1, 'customer sees own order only');
select is((select count(*)::integer from public.summerlove_pedido_itens), 1, 'customer sees items on own order only');
select throws_ok($$insert into public.summerlove_pedidos (numero, chave_idempotencia, subtotal_centavos, frete_centavos, total_centavos) values ('SL-CLIENTE', 'pedido-cliente', 1000, 0, 1000)$$, '42501', null, 'customer cannot create orders directly');
with alteracao as (
  update public.summerlove_pedidos set codigo_rastreio = 'NAO-PERMITIDO'
  where id = '51000000-0000-4000-8000-000000000002' returning id
) select is((select count(*)::integer from alteracao), 0, 'customer cannot update another order');
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub', '11000000-0000-4000-8000-000000000002', true);
select set_config('request.jwt.claims', '{"aal":"aal1"}', true);
select is(public.summerlove_is_admin(), false, 'order admin access requires MFA');
select set_config('request.jwt.claims', '{"aal":"aal2"}', true);
select is((select count(*)::integer from public.summerlove_pedidos), 2, 'admin sees all orders');
select is((select count(*)::integer from public.summerlove_regras_frete), 2, 'admin sees inactive freight rules');
select lives_ok($$update public.summerlove_pedidos set codigo_rastreio = 'BR123' where numero = 'SL-TESTE-0001'$$, 'admin can update order tracking');
select throws_ok($$insert into public.summerlove_pedido_itens (pedido_id, quantidade, produto_nome, preco_unitario_centavos) values ('51000000-0000-4000-8000-000000000001', 1, 'Item direto', 1000)$$, '42501', null, 'order items are written through the trusted server path');

select * from finish();
rollback;
