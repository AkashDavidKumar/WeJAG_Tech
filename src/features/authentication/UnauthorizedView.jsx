import { ShieldAlert } from 'lucide-react';
import Button from '@/components/common/Button';
import { getRoleLabel } from '@/utils/permissions';
import { useAuth } from '@/context/AuthContext';

export default function UnauthorizedView({
  title = 'Access Denied',
  description = 'You do not have permission to access this area.',
  showDashboardLink = true,
}) {
  const { role, logout } = useAuth();

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full rounded-2xl border border-rose-500/30 bg-slate-900/70 p-8 text-center space-y-5">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400">
          <ShieldAlert className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <h1 className="text-xl font-bold text-white">{title}</h1>
          <p className="text-sm text-slate-300 leading-relaxed">{description}</p>
          {role && (
            <p className="text-xs text-slate-400">
              Current role: <span className="font-semibold text-sky-400">{getRoleLabel(role)}</span>
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {showDashboardLink && role && (
            <Button to="/admin/dashboard" size="sm">
              Go to Dashboard
            </Button>
          )}
          <Button to="/" variant="outline" size="sm">
            Public Website
          </Button>
          <Button onClick={logout} variant="ghost" size="sm">
            Sign Out
          </Button>
        </div>
      </div>
    </div>
  );
}
