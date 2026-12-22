import { Navigate, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth } from './useAuth';
import { hasAdminAccess } from './adminAuthorization';

export function RequireAdmin({ children }: { children: ReactNode }) {
  const { loading, session, papel } = useAuth();
  const location = useLocation();

  if (loading) return <p role="status">Verificando acesso...</p>;
  if (!hasAdminAccess(session, papel)) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}
