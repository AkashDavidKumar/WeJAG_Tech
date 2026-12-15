import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Bell,
  Blocks,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  FileText,
  FolderGit2,
  Image,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Palette,
  Search,
  Settings,
  ShieldAlert,
  Users,
  X,
} from 'lucide-react';
import { ADMIN_NAV_ITEMS } from '@/config/adminRoutes';
import { useAuth } from '@/context/AuthContext';
import { getRoleLabel, isReadOnlyRole } from '@/utils/permissions';
import { cn } from '@/utils/cn';

const ADMIN_ICONS = {
  LayoutDashboard,
  FileText,
  Blocks,
  Briefcase,
  FolderGit2,
  MessageSquareQuote,
  Image,
  Palette,
  Menu,
  Search,
  Inbox,
  Bell,
  Users,
  Settings,
  ShieldAlert,
};

export default function AdminLayout() {
  const { user, role, logout, can, sendVerification } = useAuth();
  const location = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);

  const permittedNavItems = ADMIN_NAV_ITEMS.filter((item) => can(item.permission));
  const currentRoute = ADMIN_NAV_ITEMS.find((item) => location.pathname.startsWith(item.path));

  const groups = ['Overview', 'Content & CMS', 'CRM & Growth', 'Administration'];

  const handleResendVerification = async () => {
    try {
      await sendVerification();
      setVerificationSent(true);
    } catch {
      // Handled gracefully
    }
  };

  const renderNavLinks = (isMobile = false) => (
    <div className="space-y-6">
      {groups.map((group) => {
        const items = permittedNavItems.filter((i) => i.group === group);
        if (items.length === 0) return null;
        return (
          <div key={group} className="space-y-1">
            {(!sidebarCollapsed || isMobile) && (
              <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                {group}
              </p>
            )}
            {items.map((item) => {
              const Icon = ADMIN_ICONS[item.icon] || LayoutDashboard;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => isMobile && setMobileOpen(false)}
                  title={sidebarCollapsed && !isMobile ? item.label : undefined}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-sky-500/15 text-sky-400'
                        : 'text-slate-400 hover:bg-slate-800/70 hover:text-white'
                    )
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {(!sidebarCollapsed || isMobile) && <span className="truncate">{item.label}</span>}
                </NavLink>
              );
            })}
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-100">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:flex flex-col border-r border-slate-800 bg-slate-950 transition-all duration-200',
          sidebarCollapsed ? 'w-16' : 'w-64'
        )}
      >
        <div className="h-16 flex items-center justify-between px-3 border-b border-slate-800">
          <Link to="/admin/dashboard" className="flex items-center gap-2.5 overflow-hidden">
            <img src="/logo.svg" alt="WeJAG Logo" className="h-8 w-8 rounded-lg shrink-0" />
            {!sidebarCollapsed && (
              <span className="font-bold text-sm text-white truncate">WeJAG CMS</span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setSidebarCollapsed((p) => !p)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            {sidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3" aria-label="Admin sidebar navigation">
          {renderNavLinks(false)}
        </nav>

        <div className="p-3 border-t border-slate-800">
          <Link
            to="/"
            className="flex items-center justify-center rounded-lg border border-slate-800 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            {sidebarCollapsed ? 'Site' : 'View Public Site'}
          </Link>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-full bg-slate-950 border-r border-slate-800 flex flex-col">
            <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800">
              <span className="font-bold text-sm text-white">WeJAG CMS</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close admin menu"
                className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3" aria-label="Mobile admin navigation">
              {renderNavLinks(true)}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-16 border-b border-slate-800 bg-slate-950/90 backdrop-blur px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <Menu className="h-5 w-5" />
            </button>
            <nav aria-label="Breadcrumb" className="text-xs sm:text-sm text-slate-400 truncate">
              <Link to="/admin/dashboard" className="hover:text-white">
                Admin
              </Link>
              {currentRoute && (
                <>
                  <span className="mx-2 text-slate-600">/</span>
                  <span className="text-white font-medium">{currentRoute.label}</span>
                </>
              )}
            </nav>
          </div>

          {/* Profile Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setProfileMenuOpen((p) => !p)}
              className="flex items-center gap-2.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs hover:border-slate-700 cursor-pointer"
              aria-expanded={profileMenuOpen}
              aria-label="User profile menu"
            >
              <span className="hidden sm:inline text-slate-200 truncate max-w-[160px]">
                {user?.email}
              </span>
              <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-[11px] font-semibold text-sky-400">
                {getRoleLabel(role)}
              </span>
            </button>

            {profileMenuOpen && (
              <div className="absolute right-0 mt-2 w-60 rounded-xl border border-slate-800 bg-slate-900 p-2 shadow-xl z-40">
                <div className="px-3 py-2 border-b border-slate-800">
                  <p className="text-xs font-medium text-white truncate">{user?.email}</p>
                  <p className="text-[11px] text-sky-400 mt-0.5">{getRoleLabel(role)} Account</p>
                </div>
                <div className="pt-1 space-y-1">
                  <Link
                    to="/"
                    onClick={() => setProfileMenuOpen(false)}
                    className="block rounded-lg px-3 py-2 text-xs text-slate-300 hover:bg-slate-800 hover:text-white"
                  >
                    View Public Website
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Email verification / Read-only banners */}
        {user && user.emailVerified === false && (
          <div className="bg-amber-950/40 border-b border-amber-500/30 px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200">
            <span>Your email address is not verified yet.</span>
            {verificationSent ? (
              <span className="text-emerald-300 font-medium">Verification email sent.</span>
            ) : (
              <button
                type="button"
                onClick={handleResendVerification}
                className="font-semibold text-amber-300 hover:underline cursor-pointer"
              >
                Resend verification email
              </button>
            )}
          </div>
        )}

        {isReadOnlyRole(role) && (
          <div className="bg-slate-900 border-b border-slate-800 px-4 sm:px-6 py-2 text-xs text-slate-400">
            Read-only Viewer mode: editing and administrative actions are disabled.
          </div>
        )}

        {/* Page Header + Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {currentRoute && (
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-bold text-white">{currentRoute.label}</h1>
              <p className="text-sm text-slate-400">{currentRoute.description}</p>
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
}
