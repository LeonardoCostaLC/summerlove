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

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  if (!supabaseUrl || !anonKey) return response(503, { error: 'service_unavailable' });

  const authorization = request.headers.get('Authorization');
  if (!authorization?.startsWith('Bearer ')) return response(401, { error: 'auth_required' });

  let input: unknown;
  try { input = await request.json(); } catch { return response(400, { error: 'invalid_json' }); }
  if (!input || typeof input !== 'object' || Array.isArray(input)) return response(400, { error: 'invalid_request' });
  const body = input as Record<string, unknown>;

  const pedidoId = body.pedido_id;
  const provedor = body.provedor;
  const eventoId = body.evento_id;
  const status = body.status;

  if (typeof pedidoId !== 'string' || !pedidoId) return response(400, { error: 'invalid_pedido_id' });
  if (typeof provedor !== 'string' || !provedor) return response(400, { error: 'invalid_provedor' });
  if (typeof eventoId !== 'string' || !eventoId) return response(400, { error: 'invalid_evento_id' });
  if (typeof status !== 'string' || !status) return response(400, { error: 'invalid_status' });

  const supabase = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await supabase.rpc('summerlove_confirmar_pagamento', {
    p_pedido_id: pedidoId,
    p_provedor: provedor,
    p_evento_id: eventoId,
    p_status: status,
  });

  if (error) {
    const message = error.message.match(/^(evento_id_obrigatorio|pedido_nao_encontrado|provedor_mismatch|status_pagamento_invalido)$/)?.[1] ?? 'confirmation_failed';
    return response(message === 'pedido_nao_encontrado' ? 404 : 400, { error: message });
  }

  return response(200, data as Record<string, unknown>);
});