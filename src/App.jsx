import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from '@/components/layout/PublicLayout';
import { PERMISSIONS } from '@/config/roles';
import { AuthProvider } from '@/context/AuthContext';
import { SiteContentProvider } from '@/context/SiteContentContext';
import { ThemeProvider } from '@/context/ThemeContext';
import ProtectedRoute from '@/features/authentication/ProtectedRoute';
import AboutPage from '@/pages/public/AboutPage';
import CmsDynamicPage from '@/pages/public/CmsDynamicPage';
import ContactPage from '@/pages/public/ContactPage';
import HomePage from '@/pages/public/HomePage';
import NotFoundPage from '@/pages/public/NotFoundPage';
import PortfolioPage from '@/pages/public/PortfolioPage';
import PrivacyPolicyPage from '@/pages/public/PrivacyPolicyPage';
import ProjectDetailPage from '@/pages/public/ProjectDetailPage';
import ServiceDetailPage from '@/pages/public/ServiceDetailPage';
import ServicesPage from '@/pages/public/ServicesPage';
import TermsPage from '@/pages/public/TermsPage';

const AdminLayout = lazy(() => import('@/components/layout/AdminLayout'));
const LoginPage = lazy(() => import('@/pages/admin/LoginPage'));
const AdminDashboardPage = lazy(() => import('@/pages/admin/AdminDashboardPage'));
const PagesManagerPage = lazy(() => import('@/pages/admin/PagesManagerPage'));
const PageBuilderPage = lazy(() => import('@/pages/admin/PageBuilderPage'));
const ThemeEditorPage = lazy(() => import('@/pages/admin/ThemeEditorPage'));
const NavigationManagerPage = lazy(() => import('@/pages/admin/NavigationManagerPage'));
const TeamPage = lazy(() => import('@/pages/admin/TeamPage'));
const InquiriesPage = lazy(() => import('@/pages/admin/InquiriesPage'));
const NotificationsPage = lazy(() => import('@/pages/admin/NotificationsPage'));
const AuditLogsPage = lazy(() => import('@/pages/admin/AuditLogsPage'));
const ModulePlaceholderPage = lazy(() => import('@/pages/admin/ModulePlaceholderPage'));

function AdminSuspenseFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-400 text-sm">
      Loading admin module...
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<AdminSuspenseFallback />}>
      <Routes>
        {/* Public Website Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/services/:slug" element={<ServiceDetailPage />} />
          <Route path="/portfolio" element={<PortfolioPage />} />
          <Route path="/portfolio/:slug" element={<ProjectDetailPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/terms-and-conditions" element={<TermsPage />} />
          <Route path="/:slug" element={<CmsDynamicPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Admin Auth Route */}
        <Route path="/admin/login" element={<LoginPage />} />

        {/* Protected Admin Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredPermission={PERMISSIONS.DASHBOARD_VIEW}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboardPage />} />
          <Route
            path="pages"
            element={
              <ProtectedRoute requiredPermission={PERMISSIONS.PAGES_READ}>
                <PagesManagerPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="pages/:id/edit"
            element={
              <ProtectedRoute requiredPermission={PERMISSIONS.PAGES_WRITE}>
                <PageBuilderPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="page-builder"
            element={
              <ProtectedRoute requiredPermission={PERMISSIONS.PAGES_WRITE}>
                <PageBuilderPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="services"
            element={
              <ProtectedRoute requiredPermission={PERMISSIONS.SERVICES_READ}>
                <ModulePlaceholderPage title="Services Manager" phase="Phase 4 (Content)" />
              </ProtectedRoute>
            }
          />
          <Route
            path="projects"
            element={
              <ProtectedRoute requiredPermission={PERMISSIONS.PROJECTS_READ}>
                <ModulePlaceholderPage title="Portfolio Projects Manager" phase="Phase 4 (Content)" />
              </ProtectedRoute>
            }
          />
          <Route
            path="testimonials"
            element={
              <ProtectedRoute requiredPermission={PERMISSIONS.TESTIMONIALS_READ}>
                <ModulePlaceholderPage title="Testimonials Manager" phase="Phase 4 (Content)" />
              </ProtectedRoute>
            }
          />
          <Route
            path="media"
            element={
              <ProtectedRoute requiredPermission={PERMISSIONS.MEDIA_READ}>
                <ModulePlaceholderPage title="Media Library" phase="Phase 4 (Content)" />
              </ProtectedRoute>
            }
          />
          <Route
            path="theme-editor"
            element={
              <ProtectedRoute requiredPermission={PERMISSIONS.THEME_READ}>
                <ThemeEditorPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="navigation"
            element={
              <ProtectedRoute requiredPermission={PERMISSIONS.NAVIGATION_READ}>
                <NavigationManagerPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="seo"
            element={
              <ProtectedRoute requiredPermission={PERMISSIONS.SEO_READ}>
                <ModulePlaceholderPage title="SEO Manager" phase="Phase 4 (SEO)" />
              </ProtectedRoute>
            }
          />
          <Route
            path="inquiries"
            element={
              <ProtectedRoute requiredPermission={PERMISSIONS.INQUIRIES_READ}>
                <InquiriesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="notifications"
            element={
              <ProtectedRoute requiredPermission={PERMISSIONS.NOTIFICATIONS_READ}>
                <NotificationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="team"
            element={
              <ProtectedRoute requiredPermission={PERMISSIONS.TEAM_READ}>
                <TeamPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="settings"
            element={
              <ProtectedRoute requiredPermission={PERMISSIONS.SETTINGS_READ}>
                <ModulePlaceholderPage title="Site Settings" phase="Phase 5/6" />
              </ProtectedRoute>
            }
          />
          <Route
            path="audit-logs"
            element={
              <ProtectedRoute requiredPermission={PERMISSIONS.AUDIT_LOGS_READ}>
                <AuditLogsPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <SiteContentProvider>
        <AuthProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </AuthProvider>
      </SiteContentProvider>
    </ThemeProvider>
  );
}
