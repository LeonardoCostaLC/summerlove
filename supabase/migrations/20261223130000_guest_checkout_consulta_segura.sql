-- T13: guest checkout remains authenticated through Supabase Anonymous Auth.
-- The caller supplies a stable 256-bit hex consultation token; only its SHA-256
-- hash is persisted so retries can safely return the same bearer token.
create or replace function public.summerlove_criar_pedido_com_consulta(
  p_chave_idempotencia text,
  p_itens jsonb,
  p_uf text,
  p_nome_contato text,
  p_email_contato text,
  p_telefone_contato text,
  p_endereco_entrega jsonb,
  p_consulta_token text
) returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_cliente_id uuid := auth.uid();
  v_key text;
  v_existing_id uuid;
  v_order jsonb;
  v_order_id uuid;
  v_token_hash text;
  v_saved_hash text;
  v_guest_orders bigint;
begin
  if v_cliente_id is null then
    raise exception using errcode = '28000', message = 'auth-required';
  end if;
  if p_consulta_token is null or p_consulta_token !~ '^[0-9a-f]{64}$' then
    raise exception using errcode = '22023', message = 'invalid-consultation-token';
  end if;
  v_token_hash := encode(sha256(convert_to(p_consulta_token, 'UTF8')), 'hex');

  if auth.jwt()->>'is_anonymous' = 'true' then
    -- Serialize guest submissions per anonymous identity. Retries of an existing
    -- idempotency key do not consume the new-order budget.
    perform pg_advisory_xact_lock(hashtext('summerlove:guest-order:' || v_cliente_id::text));
    v_key := v_cliente_id::text || ':' || p_chave_idempotencia;
    select p.id into v_existing_id
      from public.summerlove_pedidos p
      where p.chave_idempotencia = v_key;
    if not found then
      select count(*) into v_guest_orders
        from public.summerlove_pedidos p
        where p.cliente_id = v_cliente_id
          and p.created_at > now() - interval '1 hour';
      if v_guest_orders >= 3 then
        raise exception using errcode = 'P0001', message = 'guest-order-rate-limited';
      end if;
    end if;
  end if;

  v_order := public.summerlove_criar_pedido(
    p_chave_idempotencia, p_itens, p_uf, p_nome_contato,
    p_email_contato, p_telefone_contato, p_endereco_entrega
  );
  v_order_id := (v_order->>'pedido_id')::uuid;
  select p.token_consulta_hash into v_saved_hash
    from public.summerlove_pedidos p
    where p.id = v_order_id
    for update;
  if not found then
    raise exception using errcode = 'P0001', message = 'order-not-found';
  end if;
  if v_saved_hash is not null and v_saved_hash is distinct from v_token_hash then
    raise exception using errcode = '22023', message = 'consultation-token-mismatch';
  end if;
  if v_saved_hash is null then
    begin
      update public.summerlove_pedidos
        set token_consulta_hash = v_token_hash
        where id = v_order_id;
    exception when unique_violation then
      raise exception using errcode = '22023', message = 'consultation-token-reused';
    end;
  end if;
  return jsonb_build_object('order', v_order, 'consulta_token', p_consulta_token);
end;
$$;

create or replace function public.summerlove_consultar_pedido(p_consulta_token text)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_token_hash text;
  v_order jsonb;
begin
  if auth.uid() is null then
    raise exception using errcode = '28000', message = 'auth-required';
  end if;
  if p_consulta_token is null or p_consulta_token !~ '^[0-9a-f]{64}$' then
    raise exception using errcode = '22023', message = 'invalid-consultation-token';
  end if;
  v_token_hash := encode(sha256(convert_to(p_consulta_token, 'UTF8')), 'hex');
  select jsonb_build_object(
    'pedido_id', p.id,
    'numero', p.numero,
    'status', p.status,
    'subtotal_centavos', p.subtotal_centavos,
    'frete_centavos', p.frete_centavos,
    'total_centavos', p.total_centavos,
    'expira_em', p.expira_em,
    'itens', coalesce((
      select jsonb_agg(jsonb_build_object(
        'produto_nome', i.produto_nome,
        'variacao_tamanho', i.variacao_tamanho,
        'quantidade', i.quantidade,
        'preco_unitario_centavos', i.preco_unitario_centavos
      ) order by i.id)
      from public.summerlove_pedido_itens i
      where i.pedido_id = p.id
    ), '[]'::jsonb)
  ) into v_order
  from public.summerlove_pedidos p
  where p.token_consulta_hash = v_token_hash;
  return v_order;
end;
$$;

-- All order writes go through T13 so anonymous identity budgets and lookup tokens
-- cannot be bypassed by calling the lower-level T12 RPC directly.
revoke all on function public.summerlove_criar_pedido(text, jsonb, text, text, text, text, jsonb) from public, anon, authenticated;
revoke all on function public.summerlove_criar_pedido_com_consulta(text, jsonb, text, text, text, text, jsonb, text) from public, anon;
revoke all on function public.summerlove_consultar_pedido(text) from public, anon;
grant execute on function public.summerlove_criar_pedido_com_consulta(text, jsonb, text, text, text, text, jsonb, text) to authenticated;
grant execute on function public.summerlove_consultar_pedido(text) to authenticated;
