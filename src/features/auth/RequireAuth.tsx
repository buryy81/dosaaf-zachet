import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../../store/AppState';

export function RequireAuth({ children }: { children: ReactNode }) {
  const { state } = useApp();
  const location = useLocation();

  if (!state.user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  return <>{children}</>;
}
