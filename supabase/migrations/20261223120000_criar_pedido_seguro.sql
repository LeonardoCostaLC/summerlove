alter table public.summerlove_pedidos
  add column fingerprint_idempotencia text;

create table public.summerlove_reservas_estoque (
  id uuid primary key default gen_random_uuid(),
  pedido_id uuid not null references public.summerlove_pedidos(id) on delete cascade,
  variacao_id uuid not null references public.summerlove_variacoes(id) on delete restrict,
  quantidade integer not null check (quantidade > 0),
  expira_em timestamptz not null,
  estado text not null default 'ativa' check (estado in ('ativa', 'consumida', 'liberada')),
  created_at timestamptz not null default now(),
  unique (pedido_id, variacao_id)
);
create index summerlove_reservas_disponiveis_idx
  on public.summerlove_reservas_estoque (variacao_id, expira_em)
  where estado = 'ativa';
alter table public.summerlove_reservas_estoque enable row level security;
revoke all on public.summerlove_reservas_estoque from anon, authenticated;

create or replace function public.summerlove_criar_pedido(
  p_chave_idempotencia text,
  p_itens jsonb,
  p_uf text,
  p_nome_contato text,
  p_email_contato text,
  p_telefone_contato text,
  p_endereco_entrega jsonb
) returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_cliente_id uuid := auth.uid();
  v_key text;
  v_fingerprint text;
  v_existing public.summerlove_pedidos%rowtype;
  v_frete public.summerlove_regras_frete%rowtype;
  v_pedido public.summerlove_pedidos%rowtype;
  v_item record;
  v_product public.summerlove_produtos%rowtype;
  v_variation public.summerlove_variacoes%rowtype;
  v_expira timestamptz := now() + interval '15 minutes';
  v_subtotal integer := 0;
  v_total integer;
  v_numero text;
  v_reservado bigint;
begin
  if v_cliente_id is null then raise exception using errcode = '28000', message = 'auth-required'; end if;
  if p_chave_idempotencia is null or length(p_chave_idempotencia) < 16 or length(p_chave_idempotencia) > 128 then
    raise exception using errcode = '22023', message = 'invalid-idempotency-key';
  end if;
  if p_itens is null or jsonb_typeof(p_itens) <> 'array' or jsonb_array_length(p_itens) not between 1 and 50 then
    raise exception using errcode = '22023', message = 'invalid-items';
  end if;
  if p_uf is null or p_uf !~ '^[A-Z]{2}$' then raise exception using errcode = '22023', message = 'invalid-shipping-state'; end if;
  if length(trim(coalesce(p_nome_contato, ''))) not between 2 and 120 then raise exception using errcode = '22023', message = 'invalid-contact-name'; end if;
  if length(trim(coalesce(p_email_contato, ''))) = 0 and length(trim(coalesce(p_telefone_contato, ''))) = 0 then
    raise exception using errcode = '22023', message = 'invalid-contact-channel';
  end if;
  if length(trim(coalesce(p_email_contato, ''))) > 0
     and trim(p_email_contato) !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then
    raise exception using errcode = '22023', message = 'invalid-contact-email';
  end if;
  if length(trim(coalesce(p_telefone_contato, ''))) > 0
     and length(regexp_replace(p_telefone_contato, '[^0-9]', '', 'g')) not between 10 and 13 then
    raise exception using errcode = '22023', message = 'invalid-contact-phone';
  end if;
  if p_endereco_entrega is null or jsonb_typeof(p_endereco_entrega) <> 'object'
     or exists (
       select 1 from (values ('cep'), ('logradouro'), ('numero'), ('bairro'), ('cidade'), ('uf')) as required(key)
       where jsonb_typeof(p_endereco_entrega->required.key) is distinct from 'string'
         or length(trim(coalesce(p_endereco_entrega->>required.key, ''))) = 0
     ) then
    raise exception using errcode = '22023', message = 'invalid-address';
  end if;
  if p_endereco_entrega->>'cep' !~ '^[0-9]{5}-?[0-9]{3}$' then
    raise exception using errcode = '22023', message = 'invalid-postal-code';
  end if;
  if upper(coalesce(p_endereco_entrega->>'uf', '')) <> p_uf then
    raise exception using errcode = '22023', message = 'shipping-state-mismatch';
  end if;
  if length(coalesce(p_endereco_entrega::text, '')) > 4000
     or length(coalesce(p_email_contato, '')) > 254
     or length(coalesce(p_telefone_contato, '')) > 32 then
    raise exception using errcode = '22023', message = 'contact-or-address-too-long';
  end if;
  if exists (
    select 1 from jsonb_array_elements(p_itens) as e(item)
    where jsonb_typeof(e.item) <> 'object'
      or jsonb_typeof(e.item->'variacao_id') <> 'string'
      or jsonb_typeof(e.item->'quantidade') <> 'number'
      or coalesce(e.item->>'quantidade', '') !~ '^[1-9][0-9]?$'
  ) then
    raise exception using errcode = '22023', message = 'invalid-items';
  end if;
  if exists (
    select 1 from jsonb_array_elements(p_itens) as e(item)
    group by e.item->>'variacao_id' having count(*) > 1
  ) then raise exception using errcode = '22023', message = 'duplicate-variation'; end if;

  v_key := v_cliente_id::text || ':' || p_chave_idempotencia;
  v_fingerprint := md5(jsonb_build_object(
    'itens', p_itens, 'uf', p_uf, 'nome', trim(p_nome_contato),
    'email', lower(trim(coalesce(p_email_contato, ''))),
    'telefone', trim(coalesce(p_telefone_contato, '')), 'endereco', p_endereco_entrega
  )::text);
  perform pg_advisory_xact_lock(hashtext(v_key));
  select * into v_existing from public.summerlove_pedidos where chave_idempotencia = v_key;
  if found then
    if v_existing.fingerprint_idempotencia is distinct from v_fingerprint then
      raise exception using errcode = '22023', message = 'idempotency-key-reused';
    end if;
    if v_existing.status = 'aguardando_pagamento' and v_existing.expira_em <= now() then
      update public.summerlove_pedidos
      set status = 'expirado', updated_at = now()
      where id = v_existing.id
      returning * into v_existing;
    end if;
    return jsonb_build_object('pedido_id', v_existing.id, 'numero', v_existing.numero, 'status', v_existing.status,
      'subtotal_centavos', v_existing.subtotal_centavos, 'frete_centavos', v_existing.frete_centavos,
      'total_centavos', v_existing.total_centavos, 'expira_em', v_existing.expira_em, 'reutilizado', true);
  end if;

  select * into v_frete from public.summerlove_regras_frete where uf = p_uf and ativa for share;
  if not found then raise exception using errcode = 'P0001', message = 'shipping-rule-unavailable'; end if;

  -- Lock each variation in deterministic order so concurrent carts serialize stock checks.
  for v_item in select x.variacao_id, x.quantidade from jsonb_to_recordset(p_itens) as x(variacao_id uuid, quantidade integer) order by x.variacao_id loop
    select v.* into v_variation from public.summerlove_variacoes v where v.id = v_item.variacao_id and v.ativa for update;
    if not found then raise exception using errcode = 'P0001', message = 'variation-unavailable'; end if;
    select p.* into v_product from public.summerlove_produtos p where p.id = v_variation.produto_id and p.status = 'publicado' for share;
    if not found then raise exception using errcode = 'P0001', message = 'product-unavailable'; end if;
    select coalesce(sum(r.quantidade), 0) into v_reservado
      from public.summerlove_reservas_estoque r
      join public.summerlove_pedidos o on o.id = r.pedido_id
      where r.variacao_id = v_variation.id and r.estado = 'ativa'
        and r.expira_em > now() and o.status = 'aguardando_pagamento';
    if v_variation.estoque - v_reservado < v_item.quantidade then
      raise exception using errcode = 'P0001', message = 'insufficient-stock';
    end if;
    v_subtotal := v_subtotal + (coalesce(v_product.preco_promocional_centavos, v_product.preco_centavos) * v_item.quantidade);
    if v_subtotal > 2000000000 then raise exception using errcode = '22003', message = 'order-total-too-large'; end if;
  end loop;

  v_total := v_subtotal + v_frete.valor_centavos;
  v_numero := 'SL-' || to_char(now() at time zone 'UTC', 'YYYYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
  insert into public.summerlove_pedidos (
    numero, cliente_id, chave_idempotencia, fingerprint_idempotencia, subtotal_centavos, frete_centavos,
    total_centavos, nome_contato, email_contato, telefone_contato, endereco_entrega, expira_em
  ) values (
    v_numero, v_cliente_id, v_key, v_fingerprint, v_subtotal, v_frete.valor_centavos,
    v_total, trim(p_nome_contato), nullif(lower(trim(coalesce(p_email_contato, ''))), ''),
    nullif(trim(coalesce(p_telefone_contato, '')), ''), p_endereco_entrega, v_expira
  ) returning * into v_pedido;

  for v_item in select x.variacao_id, x.quantidade from jsonb_to_recordset(p_itens) as x(variacao_id uuid, quantidade integer) order by x.variacao_id loop
    select v.* into v_variation from public.summerlove_variacoes v where v.id = v_item.variacao_id;
    select p.* into v_product from public.summerlove_produtos p where p.id = v_variation.produto_id;
    insert into public.summerlove_pedido_itens (pedido_id, variacao_id, quantidade, produto_nome, variacao_tamanho, variacao_cor, preco_unitario_centavos)
    values (v_pedido.id, v_variation.id, v_item.quantidade, v_product.nome, v_variation.tamanho, v_variation.cor,
      coalesce(v_product.preco_promocional_centavos, v_product.preco_centavos));
    insert into public.summerlove_reservas_estoque (pedido_id, variacao_id, quantidade, expira_em)
    values (v_pedido.id, v_variation.id, v_item.quantidade, v_expira);
  end loop;

  return jsonb_build_object('pedido_id', v_pedido.id, 'numero', v_pedido.numero, 'status', v_pedido.status,
    'subtotal_centavos', v_pedido.subtotal_centavos, 'frete_centavos', v_pedido.frete_centavos,
    'total_centavos', v_pedido.total_centavos, 'expira_em', v_pedido.expira_em, 'reutilizado', false);
end;
$$;

revoke all on function public.summerlove_criar_pedido(text, jsonb, text, text, text, text, jsonb) from public, anon;
grant execute on function public.summerlove_criar_pedido(text, jsonb, text, text, text, text, jsonb) to authenticated;
