-- T14: pagamento em ambiente de teste via API genérica.
-- Aplica a migration de pedidos com os campos de rastreamento de pagamento externo.
alter table public.summerlove_pedidos
  add column url_redirect_pagamento text,
  add column status_pagamento_sessao text default 'pendente'
    check (status_pagamento_sessao in ('pendente', 'confirmado', 'cancelado', 'expirado'));

-- Function genérica para iniciar uma sessão de pagamento externa.
create or replace function public.summerlove_iniciar_pagamento(
  p_pedido_id uuid,
  p_provedor text
) returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_pedido public.summerlove_pedidos%rowtype;
  v_sessao_id text;
  v_url_redirect text;
begin
  if p_provedor is null or p_provedor !~ '^[a-z0-9_-]{1,40}$' then
    raise exception using errcode = '22023', message = 'invalid-provider';
  end if;

  select * into v_pedido
  from public.summerlove_pedidos
  where id = p_pedido_id
  for update;

  if not found then
    raise exception using errcode = 'P0002', message = 'pedido_not_found';
  end if;
  if v_pedido.status <> 'aguardando_pagamento' then
    raise exception using errcode = '22023', message = 'pedido_not_pending';
  end if;
  if v_pedido.provedor_pagamento is not null and v_pedido.provedor_pagamento <> p_provedor then
    raise exception using errcode = '22023', message = 'provedor_mismatch';
  end if;

  v_sessao_id := 'sessao_' || encode(gen_random_bytes(16), 'hex');
  v_url_redirect := 'https://sandbox.provedor-pagamento.test/pagamento/' || v_sessao_id;

  update public.summerlove_pedidos
  set provedor_pagamento = p_provedor,
      pagamento_externo_id = v_sessao_id,
      url_redirect_pagamento = v_url_redirect,
      status_pagamento_sessao = 'pendente',
      updated_at = now()
  where id = p_pedido_id
  returning * into v_pedido;

  return jsonb_build_object(
    'pedido_id', v_pedido.id,
    'numero', v_pedido.numero,
    'url_redirect', v_url_redirect,
    'status_pagamento_sessao', v_pedido.status_pagamento_sessao
  );
end;
$$;

revoke all on function public.summerlove_iniciar_pagamento(uuid, text) from public, anon;
grant execute on function public.summerlove_iniciar_pagamento(uuid, text) to authenticated;