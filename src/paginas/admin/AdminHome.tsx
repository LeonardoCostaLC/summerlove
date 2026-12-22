import { useAuth } from '../../funcionalidades/auth/useAuth';

export function AdminHome() {
  const { signOut } = useAuth();

  async function handleSignOut() {
    await signOut();
  }

  return (
    <section aria-labelledby="admin-home-title">
      <h2 id="admin-home-title">Painel administrativo</h2>
      <p>Autenticação confirmada. As ferramentas de catálogo serão adicionadas na próxima tarefa.</p>
      <button type="button" onClick={() => void handleSignOut()}>Sair</button>
    </section>
  );
}
