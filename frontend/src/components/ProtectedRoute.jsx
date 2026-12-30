import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLE_CONFIG } from '../utils/format';

export default function ProtectedRoute({ allowedRole, children }) {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-sm text-slate-500">
        Verifying session...
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to={ROLE_CONFIG[allowedRole]?.loginPath || '/'} replace />;
  }

  if (user.role !== allowedRole) {
    return <Navigate to={ROLE_CONFIG[user.role]?.dashboardPath || '/'} replace />;
  }

  return children;
}
