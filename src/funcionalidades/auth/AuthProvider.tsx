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
    .from('profiles')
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
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      if (!nextSession) {
        setPapel(null);
        setLoading(false);
      }
    });

    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      setSession(error ? null : data.session);
      if (error || !data.session) {
        setPapel(null);
        setLoading(false);
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [supabase]);

  useEffect(() => {
    if (!session) return;

    let active = true;
    setLoading(true);
    void readRole(session.user.id).then((nextRole) => {
      if (!active) return;
      setPapel(nextRole);
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [session]);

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

    setSession(data.session);
    setPapel(role);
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

