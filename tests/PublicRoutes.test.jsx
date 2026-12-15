import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../src/App.jsx';
import { AuthProvider } from '../src/context/AuthContext.jsx';
import { SiteContentProvider } from '../src/context/SiteContentContext.jsx';
import { ThemeProvider } from '../src/context/ThemeContext.jsx';

vi.mock('@/services/firebase/config', () => ({
  isFirebaseConfigured: false,
  app: null,
  auth: null,
  db: null,
  storage: null,
  functions: null,
}));

vi.mock('@/services/firebase/inquiryService', () => ({
  submitPublicInquiry: vi.fn(async () => ({ id: 'inq_1', status: 'new' })),
  subscribeToInquiries: () => () => {},
  computeInquiryStats: () => ({ total: 0, newCount: 0, inProgressCount: 0, completedCount: 0 }),
}));

function renderAtRoute(initialEntry) {
  return render(
    <ThemeProvider>
      <SiteContentProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={[initialEntry]}>
            <AppRoutes />
          </MemoryRouter>
        </AuthProvider>
      </SiteContentProvider>
    </ThemeProvider>
  );
}

describe('Public Website Routes', () => {
  it('renders About page with founding team placeholders', () => {
    renderAtRoute('/about');
    expect(screen.getByRole('heading', { name: /About WeJAG Technologies/i })).toBeInTheDocument();
    expect(screen.getByText(/Founding Team/i)).toBeInTheDocument();
  });

  it('renders Services page with enabled services only', () => {
    renderAtRoute('/services');
    expect(screen.getByRole('heading', { name: /What We Build/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Website Development' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Web Application Development' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Android Application Development' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Mobile Application Development' })
    ).toBeInTheDocument();
    expect(screen.queryByText('Network Services')).not.toBeInTheDocument();
    expect(screen.queryByText('Teaching and Technical Training')).not.toBeInTheDocument();
  });

  it('renders Service Detail page by slug', () => {
    renderAtRoute('/services/website-development');
    expect(screen.getByRole('heading', { name: 'Website Development' })).toBeInTheDocument();
    expect(screen.getByText(/Key Deliverables/i)).toBeInTheDocument();
  });

  it('renders Portfolio page with demo labels', () => {
    renderAtRoute('/portfolio');
    expect(screen.getByRole('heading', { name: /Project Showcases/i })).toBeInTheDocument();
    expect(screen.getAllByText(/Demo Showcase/i).length).toBeGreaterThan(0);
  });

  it('renders Project Detail page by slug', () => {
    renderAtRoute('/portfolio/demo-modular-business-website-cms');
    expect(
      screen.getByRole('heading', { name: /Demo: Modular Business Website & CMS/i })
    ).toBeInTheDocument();
  });

  it('renders Privacy Policy and Terms & Conditions pages', () => {
    renderAtRoute('/privacy-policy');
    expect(screen.getByRole('heading', { name: /Privacy Policy/i })).toBeInTheDocument();

    renderAtRoute('/terms-and-conditions');
    expect(screen.getByRole('heading', { name: /Terms & Conditions/i })).toBeInTheDocument();
  });

  it('renders 404 page for unknown public routes', () => {
    renderAtRoute('/non-existent-page');
    expect(screen.getByRole('heading', { name: /Page Not Found/i })).toBeInTheDocument();
  });

  it('toggles mobile navigation drawer', () => {
    renderAtRoute('/');
    const toggleBtn = screen.getByRole('button', { name: /Open navigation menu/i });
    fireEvent.click(toggleBtn);
    expect(screen.getByRole('navigation', { name: /Mobile navigation/i })).toBeInTheDocument();
  });

  it('validates Contact form fields and shows validated confirmation', async () => {
    renderAtRoute('/contact');
    fireEvent.click(screen.getByRole('button', { name: /Submit Inquiry/i }));

    await waitFor(() => {
      expect(screen.getByText(/Please enter your full name/i)).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: 'Test User' } });
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'test@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/Phone Number/i), {
      target: { value: '+91 9876543210' },
    });
    fireEvent.change(screen.getByLabelText(/Service Interested In/i), {
      target: { value: 'Website Development' },
    });
    fireEvent.change(screen.getByLabelText(/Project Details/i), {
      target: { value: 'We need a modern responsive company website.' },
    });
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: /Submit Inquiry/i }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(/Inquiry Received/i);
    });
  });
});
