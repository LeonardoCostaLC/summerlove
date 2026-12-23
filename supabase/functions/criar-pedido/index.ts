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
  const authorization = request.headers.get('Authorization');
  if (!authorization?.startsWith('Bearer ')) return response(401, { error: 'auth_required' });
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  if (!supabaseUrl || !anonKey) return response(503, { error: 'service_unavailable' });

  let input: unknown;
  try { input = await request.json(); } catch { return response(400, { error: 'invalid_json' }); }
  if (!input || typeof input !== 'object' || Array.isArray(input)) return response(400, { error: 'invalid_request' });
  const body = input as Record<string, unknown>;
  const contact = body.contact && typeof body.contact === 'object' && !Array.isArray(body.contact) ? body.contact as Record<string, unknown> : {};
  const address = body.address && typeof body.address === 'object' && !Array.isArray(body.address) ? body.address as Record<string, unknown> : {};
  if (typeof body.idempotency_key !== 'string' || !Array.isArray(body.items) || typeof body.uf !== 'string'
      || typeof contact.name !== 'string' || (contact.email !== undefined && typeof contact.email !== 'string')
      || (contact.phone !== undefined && typeof contact.phone !== 'string')
      || !body.address || typeof body.address !== 'object' || Array.isArray(body.address)
      || ['cep', 'logradouro', 'numero', 'bairro', 'cidade', 'uf'].some(key => typeof address[key] !== 'string' || !(address[key] as string).trim())
      || String(address.uf).toUpperCase() !== body.uf
      || !/^\d{5}-?\d{3}$/.test(String(address.cep))
      || (address.complemento !== undefined && typeof address.complemento !== 'string')) {
    return response(400, { error: 'invalid_request' });
  }
  const email = String(contact.email ?? '').trim();
  const phone = String(contact.phone ?? '').trim();
  if (!email && !phone) return response(400, { error: 'invalid-contact-channel' });
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return response(400, { error: 'invalid-contact-email' });
  }
  if (phone && (phone.replace(/\D/g, '').length < 10 || phone.replace(/\D/g, '').length > 13)) {
    return response(400, { error: 'invalid-contact-phone' });
  }
  if (body.items.some(item => !item || typeof item !== 'object' || Array.isArray(item)
      || typeof (item as Record<string, unknown>).variation_id !== 'string'
      || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String((item as Record<string, unknown>).variation_id))
      || !Number.isInteger((item as Record<string, unknown>).quantity))) {
    return response(400, { error: 'invalid_items' });
  }

  const supabase = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authorization } }, auth: { persistSession: false, autoRefreshToken: false } });
  const { data: userResult, error: authError } = await supabase.auth.getUser();
  if (authError || !userResult.user) return response(401, { error: 'auth_required' });
  const { data, error } = await supabase.rpc('summerlove_criar_pedido', {
    p_chave_idempotencia: body.idempotency_key,
    p_itens: body.items.map(item => ({ variacao_id: (item as Record<string, unknown>).variation_id, quantidade: (item as Record<string, unknown>).quantity })),
    p_uf: body.uf,
    p_nome_contato: contact.name,
    p_email_contato: contact.email ?? null,
    p_telefone_contato: contact.phone ?? null,
    p_endereco_entrega: address,
  });
  if (error) {
    const code = error.message.includes('shipping-rule-unavailable') ? 409
      : ['product-unavailable', 'variation-unavailable', 'insufficient-stock'].some(message => error.message.includes(message)) ? 409
      : error.message.includes('idempotency-key-reused') ? 409
      : error.code === '22023' ? 400 : 500;
    const message = error.message.match(/(shipping-rule-unavailable|shipping-state-mismatch|product-unavailable|variation-unavailable|insufficient-stock|idempotency-key-reused|invalid-[a-z-]+)/)?.[1] ?? 'order_creation_failed';
    return response(code, { error: message });
  }
  return response(201, { order: data });
});
