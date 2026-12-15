import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import PublicLayout from '@/components/layout/PublicLayout';
import { SiteContentProvider } from '@/context/SiteContentContext';
import { ThemeProvider } from '@/context/ThemeContext';
import AboutPage from '@/pages/public/AboutPage';
import ContactPage from '@/pages/public/ContactPage';
import HomePage from '@/pages/public/HomePage';
import NotFoundPage from '@/pages/public/NotFoundPage';
import PortfolioPage from '@/pages/public/PortfolioPage';
import PrivacyPolicyPage from '@/pages/public/PrivacyPolicyPage';
import ProjectDetailPage from '@/pages/public/ProjectDetailPage';
import ServiceDetailPage from '@/pages/public/ServiceDetailPage';
import ServicesPage from '@/pages/public/ServicesPage';
import TermsPage from '@/pages/public/TermsPage';

function AdminPlaceholder() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 text-center bg-slate-950 text-slate-100">
      <h1 className="text-2xl font-bold text-white">WeJAG Admin CMS</h1>
      <p className="mt-2 text-sm text-slate-400">
        Authentication &amp; Dashboard will be implemented in Phase 3.
      </p>
      <Link to="/" className="mt-6 text-sm text-sky-400 hover:underline">
        Back to Home
      </Link>
    </main>
  );
}

export function AppRoutes() {
  return (
    <Routes>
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
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      <Route path="/admin/*" element={<AdminPlaceholder />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <SiteContentProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </SiteContentProvider>
    </ThemeProvider>
  );
}
