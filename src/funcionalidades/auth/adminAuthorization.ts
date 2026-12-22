import type { Session } from '@supabase/supabase-js';
import type { PapelUsuario } from '../../tipos/database';

export function hasAdminAccess(session: Session | null, papel: PapelUsuario | null): boolean {
  return session !== null && papel === 'admin';
}
