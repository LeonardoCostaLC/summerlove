import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../funcionalidades/auth/useAuth';

import { getSupabaseClient } from '../../lib/supabase';

export function LoginAdmin() {
  const { loading, session, papel, signIn } = useAuth();
  const client = getSupabaseClient();
  const [factor, setFactor] = useState('');
  const [code, setCode] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  if (!loading && session && papel === 'admin') return <Navigate to="/admin" replace />;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (!client) return;
      if (!factor) {
        setFactor(await signIn(email.trim(), password));
        setPassword('');
      } else {
        const result = await client.auth.mfa.challengeAndVerify({ factorId: factor, code });
        setCode('');
        if (result.error) throw new Error('Código inválido ou expirado. Tente novamente.');
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível entrar. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="admin-login" aria-labelledby="admin-login-title">
      <h2 id="admin-login-title">Entrar no painel</h2>
      <p>Acesso restrito à administração da Summer Love 027.</p>
      {!client ? (
        <p role="alert">O acesso administrativo ainda não está disponível.</p>
      ) : null}
      {client && <form onSubmit={handleSubmit}>
        {factor ? <>
          <label htmlFor="otp">Código do aplicativo autenticador</label>
          <input id="otp" inputMode="numeric" pattern="[0-9]{6}" autoComplete="one-time-code"
            value={code} onChange={event => setCode(event.target.value)} required />
          <button type="button" disabled={submitting} onClick={() => {
            setFactor(''); setCode(''); setError(''); void client.auth.signOut();
          }}>Cancelar</button>
        </> : <>
        <label htmlFor="admin-email">E-mail</label>
        <input
          id="admin-email"
          autoComplete="username"
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <label htmlFor="admin-password">Senha</label>
        <input
          id="admin-password"
          autoComplete="current-password"
          type="password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        </>}
        {error ? <p role="alert">{error}</p> : null}
        <button type="submit" disabled={submitting}>
          {submitting ? 'Entrando...' : factor ? 'Verificar código' : 'Entrar'}
        </button>
      </form>}
    </section>
  );
}
