import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowRight, Briefcase, FolderGit2, Inbox, ShieldCheck } from 'lucide-react';
import { getStatusMeta } from '@/config/inquiries';
import { PERMISSIONS } from '@/config/roles';
import { useAuth } from '@/context/AuthContext';
import { useSiteContent } from '@/context/SiteContentContext';
import { computeInquiryStats, subscribeToInquiries } from '@/services/firebase/inquiryService';
import { getRoleLabel } from '@/utils/permissions';

export default function AdminDashboardPage() {
  const { user, role, isFirebaseConfigured, can } = useAuth();
  const { enabledServices, publishedProjects } = useSiteContent();
  const [inquiries, setInquiries] = useState([]);

  const canReadInquiries = can(PERMISSIONS.INQUIRIES_READ);

  useEffect(() => {
    if (!isFirebaseConfigured || !canReadInquiries) return;
    const unsub = subscribeToInquiries(setInquiries, () => {});
    return () => unsub();
  }, [isFirebaseConfigured, canReadInquiries]);

  const inquiryStats = computeInquiryStats(inquiries);

  const stats = [
    {
      label: 'Website Status',
      value: isFirebaseConfigured ? 'Connected' : 'Local Mode',
      note: isFirebaseConfigured
        ? 'Firebase project configured'
        : 'Add .env.local keys for live sync',
      icon: ShieldCheck,
    },
    {
      label: 'Total Inquiries',
      value: canReadInquiries ? (isFirebaseConfigured ? String(inquiryStats.total) : '0') : 'Restricted',
      note: canReadInquiries
        ? isFirebaseConfigured
          ? `${inquiryStats.newCount} new • ${inquiryStats.inProgressCount} in progress`
          : 'Configure Firebase for live inquiries'
        : 'Not permitted for your role',
      icon: Inbox,
    },
    {
      label: 'Completed Inquiries',
      value: canReadInquiries
        ? isFirebaseConfigured
          ? String(inquiryStats.completedCount)
          : '0'
        : 'Restricted',
      note: 'Closed customer inquiries',
      icon: Inbox,
    },
    {
      label: 'Active Services',
      value: String(enabledServices.length),
      note: 'Enabled service offerings',
      icon: Briefcase,
    },
    {
      label: 'Portfolio Projects',
      value: String(publishedProjects.length),
      note: 'Published / demo showcases',
      icon: FolderGit2,
    },
  ];

  const quickActions = [
    {
      label: 'Inquiries CRM',
      to: '/admin/inquiries',
      permission: PERMISSIONS.INQUIRIES_READ,
    },
    {
      label: 'Pages Manager',
      to: '/admin/pages',
      permission: PERMISSIONS.PAGES_READ,
    },
    {
      label: 'Visual Page Builder',
      to: '/admin/page-builder',
      permission: PERMISSIONS.PAGES_WRITE,
    },
    {
      label: 'Manage Team & Roles',
      to: '/admin/team',
      permission: PERMISSIONS.TEAM_READ,
    },
  ].filter((a) => can(a.permission));

  const recentInquiries = inquiries.slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Welcome Card */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Welcome back, <span className="text-sky-400">{user?.email || 'Team Member'}</span>
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Signed in with <span className="text-slate-200 font-medium">{getRoleLabel(role)}</span>{' '}
            permissions.
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-400 hover:text-sky-300"
        >
          Open Public Website
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      {/* Metrics Grid */}
      <section aria-label="Dashboard overview metrics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">{stat.label}</span>
                <Icon className="h-4 w-4 text-sky-400" aria-hidden="true" />
              </div>
              <p className="text-2xl font-bold text-white">{stat.value}</p>
              <p className="text-xs text-slate-500">{stat.note}</p>
            </div>
          );
        })}
      </section>

      {/* Quick Actions & Recent Inquiries */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 space-y-4">
          <h2 className="text-base font-semibold text-white">Quick Actions</h2>
          {quickActions.length === 0 ? (
            <p className="text-sm text-slate-400">No actions available for your current role.</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {quickActions.map((action) => (
                <Link
                  key={action.to}
                  to={action.to}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm font-medium text-slate-200 hover:border-sky-500/40 hover:text-white transition-colors"
                >
                  <span>{action.label}</span>
                  <ArrowRight className="h-4 w-4 text-sky-400" />
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-sky-400" aria-hidden="true" />
              <h2 className="text-base font-semibold text-white">Recent Inquiries</h2>
            </div>
            {canReadInquiries && (
              <Link to="/admin/inquiries" className="text-xs text-sky-400 hover:underline">
                View all
              </Link>
            )}
          </div>
          {!canReadInquiries ? (
            <div className="rounded-xl border border-dashed border-slate-800 p-6 text-center text-sm text-slate-400">
              Inquiries are restricted for your role.
            </div>
          ) : recentInquiries.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-800 p-6 text-center text-sm text-slate-400">
              No inquiries recorded yet.
            </div>
          ) : (
            <ul className="space-y-2">
              {recentInquiries.map((inq) => {
                const meta = getStatusMeta(inq.status);
                return (
                  <li
                    key={inq.id}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-white truncate">{inq.name}</p>
                      <p className="text-slate-400 truncate">{inq.service}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
