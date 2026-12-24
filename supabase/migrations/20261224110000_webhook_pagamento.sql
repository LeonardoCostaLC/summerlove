-- T15: confirmação automática de pagamento via webhook.
-- Cria a tabela summerlove_eventos_pagamento (idempotência de eventos) e a
-- function summerlove_confirmar_pagamento que valida a notificação do provedor,
-- atualiza o pedido para pago e consome as reservas de estoque.
-- Idempotente: evento repetido não altera o pedido duas vezes.

create table public.summerlove_eventos_pagamento (
  id uuid primary key default gen_random_uuid(),
  pedido_id uuid not null references public.summerlove_pedidos(id) on delete cascade,
  provedor text not null,
  evento_id text not null,
  status text not null check (status in ('aprovado', 'recusado')),
  criado_em timestamptz not null default now(),
  unique (evento_id)
);
create index summerlove_eventos_pedido_idx
  on public.summerlove_eventos_pagamento (pedido_id);
alter table public.summerlove_eventos_pagamento enable row level security;
revoke all on public.summerlove_eventos_pagamento from anon, authenticated;

create or replace function public.summerlove_confirmar_pagamento(
  p_pedido_id uuid,
  p_provedor text,
  p_evento_id text,
  p_status text
) returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_pedido public.summerlove_pedidos%rowtype;
  v_evento public.summerlove_eventos_pagamento%rowtype;
  v_reservas integer;
begin
  if p_evento_id is null or p_evento_id = '' then
    raise exception using errcode = '22023', message = 'evento_id_obrigatorio';
  end if;

  insert into public.summerlove_eventos_pagamento (pedido_id, provedor, evento_id, status)
  values (p_pedido_id, p_provedor, p_evento_id, p_status)
  on conflict (evento_id) do nothing
  returning * into v_evento;

  if v_evento.id is null then
    return jsonb_build_object('resultado', 'ja_processado', 'pedido_id', p_pedido_id);
  end if;

  select * into v_pedido
  from public.summerlove_pedidos
  where id = p_pedido_id
  for update;

  if not found then
    raise exception using errcode = 'P0002', message = 'pedido_nao_encontrado';
  end if;

  if v_pedido.provedor_pagamento is not null and v_pedido.provedor_pagamento <> p_provedor then
    raise exception using errcode = '22023', message = 'provedor_mismatch';
  end if;

  if v_pedido.status = 'pago' then
    return jsonb_build_object('resultado', 'ja_pago', 'pedido_id', p_pedido_id);
  end if;

  if p_status = 'aprovado' then
    update public.summerlove_pedidos
    set status = 'pago',
        status_pagamento_sessao = 'confirmado',
        updated_at = now()
    where id = p_pedido_id;

    update public.summerlove_reservas_estoque
    set estado = 'consumida',
        updated_at = now()
    where pedido_id = p_pedido_id
      and estado = 'ativa';

    get diagnostics v_reservas = row_count;
  elsif p_status = 'recusado' then
    update public.summerlove_pedidos
    set status = 'cancelado',
        status_pagamento_sessao = 'cancelado',
        updated_at = now()
    where id = p_pedido_id;

    update public.summerlove_reservas_estoque
    set estado = 'liberada',
        updated_at = now()
    where pedido_id = p_pedido_id
      and estado = 'ativa';
  else
    raise exception using errcode = '22023', message = 'status_pagamento_invalido';
  end if;

  return jsonb_build_object(
    'resultado', 'processado',
    'pedido_id', p_pedido_id,
    'status', p_status,
    'reservas_consumidas', v_reservas
  );
end;
$$;

revoke all on function public.summerlove_confirmar_pagamento(uuid, text, text, text) from public, anon;
grant execute on function public.summerlove_confirmar_pagamento(uuid, text, text, text) to authenticated;(
    'resultado', 'processado',
    'pedido_id', p_pedido_id,
    'status', p_status,
    'reservas_consumidas', v_reservas
  );
end;
$$;

revoke all on function public.summerlove_confirmar_pagamento(uuid, text, text, text) from public, anon;
grant execute on function public.summerlove_confirmar_pagamento(uuid, text, text, text) to authenticated;