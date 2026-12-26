import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../hooks';
import type { Role } from '../services';
import { homeFor } from './paths';

/** Sends users to their own home page when a route belongs to the other role. */
export function RequireRole({ role }: { role: Role }) {
  const user = useAuth((s) => s.user);
  if (user && user.role !== role) return <Navigate to={homeFor(user.role)} replace />;
  return <Outlet />;
}
