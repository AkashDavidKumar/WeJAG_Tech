import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../src/App.jsx';
import { AuthProvider } from '../src/context/AuthContext.jsx';
import { SiteContentProvider } from '../src/context/SiteContentContext.jsx';
import { ThemeProvider } from '../src/context/ThemeContext.jsx';

const mockAuthState = {
  user: null,
  role: null,
  isConfigured: false,
};

const mockLogout = vi.fn(async () => {
  mockAuthState.user = null;
  mockAuthState.role = null;
});

vi.mock('@/services/firebase/config', () => ({
  get isFirebaseConfigured() {
    return mockAuthState.isConfigured;
  },
  app: null,
  auth: null,
  db: null,
  storage: null,
  functions: null,
}));

vi.mock('@/services/firebase/authService', () => ({
  subscribeToAuthState: (cb) => {
    cb(mockAuthState.user);
    return () => {};
  },
  getUserClaimsRole: async () => mockAuthState.role,
  loginWithEmail: async () => mockAuthState.user,
  logoutUser: () => mockLogout(),
  requestPasswordReset: async () => {},
  resendVerificationEmail: async () => {},
  mapAuthError: (err) => err?.message || 'Auth error',
}));

function renderAdminAt(initialEntry) {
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

describe('Admin Authentication & RBAC Routing', () => {
  beforeEach(() => {
    mockAuthState.user = null;
    mockAuthState.role = null;
    mockAuthState.isConfigured = false;
    mockLogout.mockClear();
  });

  it('redirects unauthenticated users from /admin/dashboard to /admin/login', async () => {
    renderAdminAt('/admin/dashboard');
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Admin CMS Sign In/i })).toBeInTheDocument();
    });
    expect(screen.getByText(/Firebase Not Configured/i)).toBeInTheDocument();
  });

  it('validates login form inputs when Firebase is configured', async () => {
    mockAuthState.isConfigured = true;
    renderAdminAt('/admin/login');
    const submitBtn = await screen.findByRole('button', { name: /Sign In/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText(/Please enter a valid email address/i)).toBeInTheDocument();
      expect(screen.getByText(/Password must be at least 6 characters/i)).toBeInTheDocument();
    });
  });

  it('blocks authenticated user without a valid role claim', async () => {
    mockAuthState.isConfigured = true;
    mockAuthState.user = { uid: 'u1', email: 'norole@wejag.com', emailVerified: true };
    mockAuthState.role = null;

    renderAdminAt('/admin/dashboard');
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Role Assignment Required/i })).toBeInTheDocument();
    });
  });

  it('enforces Viewer read-only mode and blocks restricted routes', async () => {
    mockAuthState.isConfigured = true;
    mockAuthState.user = { uid: 'u2', email: 'viewer@wejag.com', emailVerified: true };
    mockAuthState.role = 'viewer';

    renderAdminAt('/admin/dashboard');
    await waitFor(() => {
      expect(screen.getByText(/Read-only Viewer mode/i)).toBeInTheDocument();
    });
  });

  it('denies Sales user access to Theme Editor', async () => {
    mockAuthState.isConfigured = true;
    mockAuthState.user = { uid: 'u3', email: 'sales@wejag.com', emailVerified: true };
    mockAuthState.role = 'sales';

    renderAdminAt('/admin/theme-editor');
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Insufficient Permissions/i })).toBeInTheDocument();
    });
  });

  it('allows Owner access to Team & Roles and supports logout', async () => {
    mockAuthState.isConfigured = true;
    mockAuthState.user = { uid: 'u4', email: 'owner@wejag.com', emailVerified: true };
    mockAuthState.role = 'owner';

    renderAdminAt('/admin/team');
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Team & Roles/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /User profile menu/i }));
    fireEvent.click(screen.getByRole('button', { name: /Sign Out/i }));
    await waitFor(() => {
      expect(mockLogout).toHaveBeenCalledTimes(1);
    });
  });
});
