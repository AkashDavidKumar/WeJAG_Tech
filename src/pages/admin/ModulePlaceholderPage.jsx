import { Construction } from 'lucide-react';
import Button from '@/components/common/Button';
import { useAuth } from '@/context/AuthContext';
import { getRoleLabel, isReadOnlyRole } from '@/utils/permissions';

export default function ModulePlaceholderPage({ title, phase = 'Phase 4', description }) {
  const { role } = useAuth();

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-8 sm:p-12 text-center max-w-2xl mx-auto space-y-4">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-sky-500/10 text-sky-400">
        <Construction className="h-6 w-6" aria-hidden="true" />
      </div>
      <span className="inline-block rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-0.5 text-xs font-semibold text-sky-300">
        Scheduled for {phase}
      </span>
      <h2 className="text-xl font-bold text-white">{title}</h2>
      <p className="text-sm text-slate-400 leading-relaxed">
        {description ||
          `This module is protected and wired into the RBAC router. Full functionality will be implemented in ${phase}.`}
      </p>
      <p className="text-xs text-slate-500">
        Current Role: <span className="text-slate-300">{getRoleLabel(role)}</span>
        {isReadOnlyRole(role) ? ' (Read-Only)' : ''}
      </p>
      <div className="pt-2">
        <Button to="/admin/dashboard" variant="outline" size="sm">
          Back to Dashboard
        </Button>
      </div>
    </div>
  );
}
