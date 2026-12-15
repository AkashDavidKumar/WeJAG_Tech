import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { hasPermission, isValidRole } from '@/utils/permissions';
import UnauthorizedView from './UnauthorizedView';

export default function ProtectedRoute({ requiredPermission, children }) {
  const { user, role, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-300"
        aria-busy="true"
        aria-label="Verifying session"
      >
        <div className="space-y-3 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-sky-400 border-t-transparent" />
          <p className="text-sm text-slate-400">Verifying authentication...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  if (!isValidRole(role)) {
    return (
      <div className="min-h-screen bg-slate-950">
        <UnauthorizedView
          title="Role Assignment Required"
          description="Your account is authenticated, but no valid WeJAG team role claim is assigned yet. Please contact the Owner or an Admin."
          showDashboardLink={false}
        />
      </div>
    );
  }

  if (requiredPermission && !hasPermission(role, requiredPermission)) {
    return (
      <UnauthorizedView
        title="Insufficient Permissions"
        description="Your assigned role does not permit access to this admin section."
      />
    );
  }

  return children;
}
