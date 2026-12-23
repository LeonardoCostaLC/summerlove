import { describe, expect, it, vi } from 'vitest';
import { createSupabaseFetch, isLcProUrl, resolveSupabaseConfig } from '../lib/supabase';

describe('destino Supabase da Summer Love', () => {
  it('aceita apenas o projeto LC PRO', () => {
    expect(isLcProUrl('https://vnibqkpxyeiekdvnqlmu.supabase.co')).toBe(true);
    expect(isLcProUrl('https://other-project.supabase.co')).toBe(false);
    expect(isLcProUrl(undefined)).toBe(false);
    expect(isLcProUrl('not a URL')).toBe(false);
  });

  it('usa as variáveis genéricas da Lovable como fallback, mantendo LC PRO', () => {
    expect(resolveSupabaseConfig({
      VITE_SUPABASE_URL: 'https://vnibqkpxyeiekdvnqlmu.supabase.co',
      VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_example',
    })).toEqual({ url: 'https://vnibqkpxyeiekdvnqlmu.supabase.co', publishableKey: 'sb_publishable_example' });
    expect(resolveSupabaseConfig({
      VITE_SUPABASE_URL: 'https://other-project.supabase.co',
      VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_example',
    })).toBeNull();
  });

  it('envia publishable keys opacas como apikey, sem Authorization de chave', async () => {
    const requests: Array<{ input: RequestInfo | URL; init?: RequestInit }> = [];
    const fetcher = vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
      requests.push({ input, init });
      return Promise.resolve(new Response());
    });
    const wrapped = createSupabaseFetch('sb_publishable_example', fetcher as typeof fetch);
    await wrapped('https://vnibqkpxyeiekdvnqlmu.supabase.co/rest/v1/summerlove_produtos', {
      headers: { Authorization: 'Bearer sb_publishable_example' },
    });
    const headers = new Headers(requests[0].init?.headers);
    expect(headers.get('apikey')).toBe('sb_publishable_example');
    expect(headers.get('Authorization')).toBeNull();
  });
});
