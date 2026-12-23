import { createContext } from 'react';
import type { Session } from '@supabase/supabase-js';
import type { PapelUsuario } from '../../tipos/database';

export interface AuthContextValue {
  loading: boolean;
  session: Session | null;
  papel: PapelUsuario | null;
  signIn: (email: string, password: string) => Promise<string>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
