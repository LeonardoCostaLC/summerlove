import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../funcionalidades/auth/useAuth';
import { getSupabaseClient } from '../../lib/supabase';
import type { Pedido, PedidoItem } from '../../tipos/database';

type PedidoStatus = Pedido['status'];
type PedidoStatusLabel = Record<PedidoStatus, string>;

const STATUS_LABELS: PedidoStatusLabel = {
  aguardando_pagamento: 'Aguardando pagamento',
  pago: 'Pago',
  em_preparo: 'Em preparo',
  enviado: 'Enviado',
  entregue: 'Entregue',
  cancelado: 'Cancelado',
  expirado: 'Expirado',
};

const STATUS_ORDER: PedidoStatus[] = [
  'aguardando_pagamento',
  'pago',
  'em_preparo',
  'enviado',
  'entregue',
  'cancelado',
  'expirado',
];

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

type PedidoDetalhe = Pedido & {
  itens: PedidoItem[];
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AdminClient = { from: (table: string) => any };

export function AdminPedidos() {
  const { signOut } = useAuth();
  const client = getSupabaseClient();
  const [pedidos, setPedidos] = useState<PedidoDetalhe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState<PedidoStatus | 'todos'>('todos');
  const [trackingCode, setTrackingCode] = useState('');
  const [saving, setSaving] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!client) { setLoading(false); setError('Configure a conexão da loja com o Supabase para administrar os pedidos.'); return; }
    const db = client as unknown as AdminClient;
    setLoading(true);
    setError('');
    const [pedidoResult, itemResult] = await Promise.all([
      db.from('summerlove_pedidos').select('*').order('created_at', { ascending: false }),
      db.from('summerlove_pedido_itens').select('*').order('created_at'),
    ]);
    if (pedidoResult.error || itemResult.error) {
      setError('Não foi possível carregar os pedidos. Verifique a conexão e tente novamente.');
    } else {
      const pedidoList = (pedidoResult.data ?? []) as Pedido[];
      const itens = (itemResult.data ?? []) as PedidoItem[];
      const itensPorPedido = new Map<string, PedidoItem[]>();
      itens.forEach(item => {
        const lista = itensPorPedido.get(item.pedido_id) ?? [];
        lista.push(item);
        itensPorPedido.set(item.pedido_id, lista);
      });
      setPedidos(pedidoList.map(pedido => ({ ...pedido, itens: itensPorPedido.get(pedido.id) ?? [] })));
    }
    setLoading(false);
  }, [client]);

  useEffect(() => { void load(); }, [load]);

  const pedidosFiltrados = useMemo(() => {
    if (statusFilter === 'todos') return pedidos;
    return pedidos.filter(pedido => pedido.status === statusFilter);
  }, [pedidos, statusFilter]);

  async function atualizarStatus(pedidoId: string, proximoStatus: PedidoStatus) {
    if (!client) return;
    const db = client as unknown as AdminClient;
    setSaving(pedidoId);
    const { error: updateError } = await db.from('summerlove_pedidos').update({ status: proximoStatus }).eq('id', pedidoId);
    setSaving(null);
    if (updateError) { setError('Não foi possível atualizar o status do pedido.'); return; }
    await load();
  }

  async function salvarRastreio(pedidoId: string) {
    if (!client) return;
    const db = client as unknown as AdminClient;
    setSaving(pedidoId);
    const { error: updateError } = await db.from('summerlove_pedidos').update({ codigo_rastreio: trackingCode.trim() || null }).eq('id', pedidoId);
    setSaving(null);
    if (updateError) { setError('Não foi possível salvar o código de rastreio.'); return; }
    setTrackingCode('');
    await load();
  }

  return <main className="admin-shell">
    <header className="admin-bar"><div><span className="admin-kicker">SUMMER LOVE 027</span><h1>Pedidos</h1></div><button type="button" onClick={() => void signOut()}>Sair</button></header>
    <p className="admin-intto">Gerencie os pedidos da sua loja.</p>
    {error && <div className="admin-error" role="alert"><span>{error}</span><button type="button" onClick={() => void load()}>Tentar novamente</button></div>}
    {loading ? <p className="admin-state" role="status">Carregando pedidos…</p> : !client ? <div className="admin-state"><p>Os pedidos ficam indisponíveis até conectar o ambiente Summer Love ao Supabase.</p></div> : <section className="admin-panel">
      <div className="admin-panel-head"><h2>Pedidos <span>{pedidosFiltrados.length}</span></h2></div>
      <div className="admin-status-filter">
        <label>Status<select value={statusFilter} onChange={e => setStatusFilter((e.target.value as PedidoStatus | 'todos'))}>
          <option value="todos">Todos</option>
          {STATUS_ORDER.map(status => <option key={status} value={status}>{STATUS_LABELS[status]}</option>)}
        </select></label>
      </div>
      {pedidosFiltrados.length === 0 && <div className="admin-empty"><span>♡</span><h3>Nenhum pedido encontrado</h3><p>Não há pedidos com este filtro.</p></div>}
      {pedidosFiltrados.map(pedido => <article className="admin-pedido" key={pedido.id}>
        <div className="admin-pedido-header">
          <div><h3>Pedido {pedido.numero}</h3><p>{pedido.nome_contato} · {pedido.email_contato}</p></div>
          <span className={'admin-status is-' + pedido.status}>{STATUS_LABELS[pedido.status]}</span>
        </div>
        <div className="admin-pedido-body">
          <div className="admin-pedido-itens">
            <h4>Itens</h4>
            <ul>{pedido.itens.map(item => <li key={item.id}>{item.quantidade} × {item.produto_nome}{item.variacao_tamanho ? ` (${item.variacao_tamanho}${item.variacao_cor ? ` / ${item.variacao_cor}` : ''})` : ''} · {currency.format(item.preco_unitario_centavos / 100)}</li>)}</ul>
          </div>
          <div className="admin-pedido-resumo">
            <p><span>Subtotal</span><strong>{currency.format(pedido.subtotal_centavos / 100)}</strong></p>
            <p><span>Entrega</span><strong>{currency.format(pedido.frete_centavos / 100)}</strong></p>
            <p className="admin-total"><span>Total</span><strong>{currency.format(pedido.total_centavos / 100)}</strong></p>
            <p><span>Pagamento</span><strong>{pedido.status_pagamento}</strong></p>
            {pedido.codigo_rastreio && <p><span>Rastreio</span><strong>{pedido.codigo_rastreio}</strong></p>}
          </div>
        </div>
        <div className="admin-pedido-actions">
          <div className="admin-status-actions">
            {STATUS_ORDER.map(status => {
              if (status === pedido.status) return null;
              return <button key={status} type="button" disabled={saving === pedido.id} onClick={() => void atualizarStatus(pedido.id, status)}>{STATUS_LABELS[status]}</button>;
            })}
          </div>
          {pedido.status !== 'cancelado' && pedido.status !== 'expirado' && <div className="admin-tracking-actions">
            <label>Código de rastreio<input value={trackingCode} onChange={e => setTrackingCode(e.target.value)} placeholder="Ex. BR123456789BR" /></label>
            <button type="button" disabled={saving === pedido.id} onClick={() => void salvarRastreio(pedido.id)}>{saving === pedido.id ? 'Salvando…' : 'Salvar rastreio'}</button>
          </div>}
        </div>
      </article>)}
    </section>}
  </main>;
}