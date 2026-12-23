import { describe, expect, it } from 'vitest';
import { isLcProUrl } from '../lib/supabase';

describe('destino Supabase da Summer Love', () => {
  it('aceita apenas o projeto LC PRO', () => {
    expect(isLcProUrl('https://vnibqkpxyeiekdvnqlmu.supabase.co')).toBe(true);
    expect(isLcProUrl('https://other-project.supabase.co')).toBe(false);
    expect(isLcProUrl(undefined)).toBe(false);
    expect(isLcProUrl('not a URL')).toBe(false);
  });
});
