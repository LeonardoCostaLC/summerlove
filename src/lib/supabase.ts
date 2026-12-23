import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let client: SupabaseClient | null | undefined;
const LC_PRO_PROJECT_REF = 'vnibqkpxyeiekdvnqlmu';

export function isLcProUrl(url: string | undefined): boolean {
  if (!url) return false;
  try {
    return new URL(url).hostname === `${LC_PRO_PROJECT_REF}.supabase.co`;
  } catch {
    return false;
  }
}

export function resolveSupabaseConfig(env: Record<string, string | undefined>): { url: string; publishableKey: string } | null {
  const url = env.VITE_SUMMERLOVE_SUPABASE_URL || env.VITE_SUPABASE_URL;
  const publishableKey = env.VITE_SUMMERLOVE_SUPABASE_ANON_KEY || env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!isLcProUrl(url) || !publishableKey || publishableKey.includes('sua-chave')) return null;
  return { url: url!, publishableKey };
}

export function createSupabaseFetch(supabaseKey: string, fetcher: typeof fetch = fetch): typeof fetch {
  return (input, init) => {
    const headers = new Headers(typeof Request !== 'undefined' && input instanceof Request ? input.headers : undefined);
    if (init?.headers) new Headers(init.headers).forEach((value, key) => headers.set(key, value));
    const opaqueKey = supabaseKey.startsWith('sb_publishable_') || supabaseKey.startsWith('sb_secret_');
    if (opaqueKey && headers.get('Authorization') === `Bearer ${supabaseKey}`) headers.delete('Authorization');
    headers.set('apikey', supabaseKey);
    return fetcher(input, { ...init, headers });
  };
}

export function getSupabaseClient(): SupabaseClient | null {
  if (client !== undefined) return client;

  const config = resolveSupabaseConfig(import.meta.env);
  if (!config) {
    client = null;
    return client;
  }

  client = createClient(config.url, config.publishableKey, {
    global: { fetch: createSupabaseFetch(config.publishableKey) },
    auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true },
  });
  return client;
}
