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

export function getSupabaseClient(): SupabaseClient | null {
  if (client !== undefined) return client;

  const url = import.meta.env.VITE_SUMMERLOVE_SUPABASE_URL;
  const publishableKey = import.meta.env.VITE_SUMMERLOVE_SUPABASE_ANON_KEY;
  if (!isLcProUrl(url) || !publishableKey || publishableKey.includes('sua-chave')) {
    client = null;
    return client;
  }

  client = createClient(url, publishableKey, {
    auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true },
  });
  return client;
}
