import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Session } from '@supabase/supabase-js';
import { getSupabaseClient } from '../../lib/supabase';
import type { PapelUsuario } from '../../tipos/database';
import { AuthContext } from './authContext';

async function readRole(userId: string): Promise<PapelUsuario | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from('summerlove_profiles')
    .select('papel')
    .eq('id', userId)
    .maybeSingle();

  if (error || (data?.papel !== 'admin' && data?.papel !== 'cliente')) return null;
  return data.papel;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const supabase = getSupabaseClient();
  const [session, setSession] = useState<Session | null>(null);
  const [papel, setPapel] = useState<PapelUsuario | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    let active = true;
    let revision = 0;
    let expiry: ReturnType<typeof setTimeout>;
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      if (!active) return;
      const current = ++revision;
      clearTimeout(expiry);
      setPapel(null);
      setSession(next);
      setLoading(Boolean(next));
      if (!next) return;
      const remaining = (next.expires_at ?? 0) * 1000 - Date.now();
      expiry = setTimeout(() => {
        revision++;
        setSession(null);
        setPapel(null);
        setLoading(false);
      }, Math.max(0, remaining));
      // Leave the Auth callback before starting another Supabase request.
      setTimeout(async () => {
        if (!active || current !== revision) return;
        try {
          const { data, error } = await supabase.rpc('summerlove_is_admin');
          if (active && current === revision && !error && data === true) setPapel('admin');
        } finally {
          if (active && current === revision) setLoading(false);
        }
      }, 0);
    });
    return () => {
      active = false;
      clearTimeout(expiry);
      listener.subscription.unsubscribe();
    };
  }, [supabase]);

  const signIn = useCallback(async (email: string, password: string) => {
    const currentClient = getSupabaseClient();
    if (!currentClient) throw new Error('A conexão com o Supabase não está configurada.');

    const { data, error } = await currentClient.auth.signInWithPassword({ email, password });
    if (error || !data.user) throw new Error('Não foi possível entrar. Confira os dados e tente novamente.');

    const role = await readRole(data.user.id);
    if (role !== 'admin') {
      await currentClient.auth.signOut();
      throw new Error('Esta conta não tem acesso ao painel administrativo.');
    }

    const factors = await currentClient.auth.mfa.listFactors();
    const factor = factors.data?.totp.find(item => item.status === 'verified');
    if (!factor) {
      await currentClient.auth.signOut();
      throw new Error('Configure o autenticador com a administração antes de entrar.');
    }
    return factor.id;
  }, []);

  const signOut = useCallback(async () => {
    const currentClient = getSupabaseClient();
    if (!currentClient) return;

    const { error } = await currentClient.auth.signOut();
    if (error) throw error;
    setSession(null);
    setPapel(null);
  }, []);

  const value = useMemo(() => ({ loading, session, papel, signIn, signOut }), [loading, session, papel, signIn, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
