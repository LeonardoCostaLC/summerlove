import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function response(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
}

Deno.serve(async request => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return response(405, { error: 'method_not_allowed' });
  if (Deno.env.get('SUMMERLOVE_CHECKOUT_ENABLED') !== 'true') return response(503, { error: 'checkout_unavailable' });
  const authorization = request.headers.get('Authorization');
  if (!authorization?.startsWith('Bearer ')) return response(401, { error: 'auth_required' });
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  if (!supabaseUrl || !anonKey) return response(503, { error: 'service_unavailable' });

  let input: unknown;
  try { input = await request.json(); } catch { return response(400, { error: 'invalid_json' }); }
  if (!input || typeof input !== 'object' || Array.isArray(input)) return response(400, { error: 'invalid_request' });
  const body = input as Record<string, unknown>;
  const pedidoId = body.pedido_id;
  const provedor = body.provedor;
  if (typeof pedidoId !== 'string' || !pedidoId) return response(400, { error: 'invalid_pedido_id' });
  if (typeof provedor !== 'string' || !provedor) return response(400, { error: 'invalid_provedor' });

  const supabase = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authorization } } });
  const { data: pedido, error: pedidoError } = await supabase
    .from('summerlove_pedidos')
    .select('id, numero, total_centavos, status, status_pagamento, provedor_pagamento, pagamento_externo_id, url_redirect_pagamento, status_pagamento_sessao')
    .eq('id', pedidoId)
    .single();
  if (pedidoError || !pedido) return response(404, { error: 'pedido_not_found' });
  if (pedido.status !== 'aguardando_pagamento') return response(409, { error: 'pedido_not_pending' });
  if (pedido.provedor_pagamento && pedido.provedor_pagamento !== provedor) return response(409, { error: 'provedor_mismatch' });

  const { data: sessao, error: sessaoError } = await supabase.rpc('summerlove_iniciar_pagamento', {
    p_pedido_id: pedidoId,
    p_provedor: provedor,
  });
  if (sessaoError) return response(400, { error: 'payment_session_failed' });
  const sessaoData = sessao as Record<string, unknown> | null;
  if (!sessaoData?.url_redirect) return response(502, { error: 'provider_unavailable' });

  return response(200, {
    pedido_id: pedidoId,
    numero: pedido.numero,
    url_redirect: sessaoData.url_redirect,
    status_pagamento_sessao: sessaoData.status_pagamento_sessao ?? 'pendente',
  });
});