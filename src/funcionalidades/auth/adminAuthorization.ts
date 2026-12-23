import type { Session } from '@supabase/supabase-js';
import type { PapelUsuario } from '../../tipos/database';

export function hasAdminAccess(session: Session | null, papel: PapelUsuario | null): boolean {
  return (session?.expires_at ?? 0) * 1000 > Date.now() && papel === 'admin';
}
