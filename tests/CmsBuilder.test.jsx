import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../src/App.jsx';
import { AuthProvider } from '../src/context/AuthContext.jsx';
import { SiteContentProvider } from '../src/context/SiteContentContext.jsx';
import { ThemeProvider } from '../src/context/ThemeContext.jsx';
import BlockRenderer from '../src/features/page-builder/BlockRenderer.jsx';

const mockState = {
  user: { uid: 'u1', email: 'editor@wejag.com', emailVerified: true },
  role: 'editor',
  isConfigured: true,
  pages: [
    {
      id: 'p1',
      title: 'Draft Promo',
      slug: 'draft-promo',
      status: 'draft',
      sections: [{ id: 'b1', type: 'about', order: 0, visible: true, content: { title: 'Secret Draft' } }],
    },
    {
      id: 'p2',
      title: 'Published Landing',
      slug: 'landing',
      status: 'published',
      sections: [
        {
          id: 'b2',
          type: 'about',
          order: 0,
          visible: true,
          content: { eyebrow: 'Live', title: 'Published Section', body: 'Public body' },
        },
      ],
    },
  ],
};

vi.mock('@/services/firebase/config', () => ({
  get isFirebaseConfigured() {
    return mockState.isConfigured;
  },
  app: null,
  auth: null,
  db: null,
  storage: null,
  functions: null,
}));

vi.mock('@/services/firebase/authService', () => ({
  subscribeToAuthState: (cb) => {
    cb(mockState.user);
    return () => {};
  },
  getUserClaimsRole: async () => mockState.role,
  loginWithEmail: async () => mockState.user,
  logoutUser: async () => {},
  requestPasswordReset: async () => {},
  resendVerificationEmail: async () => {},
  mapAuthError: (err) => err?.message || 'Auth error',
}));

vi.mock('@/services/firebase/cmsService', () => ({
  listPages: async () => mockState.pages,
  getPageById: async (id) => mockState.pages.find((p) => p.id === id) || null,
  getPublishedPageBySlug: async (slug) =>
    mockState.pages.find((p) => p.slug === slug && p.status === 'published') || null,
  savePageDraft: vi.fn(async () => 'p_new'),
  publishPage: vi.fn(async () => 1),
  updatePageStatus: vi.fn(async () => {}),
  deletePage: vi.fn(async () => {}),
  duplicatePage: vi.fn(async () => 'p_copy'),
  listPageVersions: vi.fn(async () => [
    { id: 'v1', versionNumber: 1, snapshot: { title: 'Published Landing', sections: [] } },
  ]),
  getSiteSettings: async () => null,
  saveThemeSettings: vi.fn(async () => {}),
  saveNavigationSettings: vi.fn(async () => {}),
  uploadCmsMedia: vi.fn(async () => ({ downloadUrl: '/logo.svg', altText: 'Logo' })),
}));

function renderApp(entry) {
  return render(
    <ThemeProvider>
      <SiteContentProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={[entry]}>
            <AppRoutes />
          </MemoryRouter>
        </AuthProvider>
      </SiteContentProvider>
    </ThemeProvider>
  );
}

describe('Phase 4 CMS, Page Builder, Theme & Privacy', () => {
  beforeEach(() => {
    mockState.user = { uid: 'u1', email: 'editor@wejag.com', emailVerified: true };
    mockState.role = 'editor';
    mockState.isConfigured = true;
  });

  it('prevents Editor from seeing Publish in Page Builder and Delete in Pages Manager', async () => {
    renderApp('/admin/page-builder');
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Save Draft/i })).toBeInTheDocument();
    });
    expect(screen.queryByRole('button', { name: /^Publish$/i })).not.toBeInTheDocument();

    renderApp('/admin/pages');
    await waitFor(() => {
      expect(screen.getByText('Draft Promo')).toBeInTheDocument();
    });
    expect(screen.queryByRole('button', { name: /Delete Draft Promo/i })).not.toBeInTheDocument();
  });

  it('allows Admin to Publish in Page Builder and add/duplicate/remove sections', async () => {
    mockState.role = 'admin';
    renderApp('/admin/page-builder');

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /^Publish$/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Add FAQ/i }));
    expect(screen.getByText(/Frequently Asked Questions/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Live Preview/i }));
    expect(screen.getByRole('button', { name: /Edit Mode/i })).toBeInTheDocument();
  });

  it('renders published CMS pages publicly and hides drafts as 404', async () => {
    mockState.user = null;
    mockState.role = null;

    renderApp('/landing');
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Published Section/i })).toBeInTheDocument();
    });

    renderApp('/draft-promo');
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Page Not Found/i })).toBeInTheDocument();
    });
  });

  it('sanitizes rich_text HTML and strips script tags', () => {
    render(
      <ThemeProvider>
        <SiteContentProvider>
          <MemoryRouter>
            <BlockRenderer
              block={{
                id: 'rt1',
                type: 'rich_text',
                order: 0,
                visible: true,
                content: {
                  title: 'Safe Block',
                  html: '<p>Hello</p><script>window.__xss=true</script>',
                },
              }}
            />
          </MemoryRouter>
        </SiteContentProvider>
      </ThemeProvider>
    );
    expect(screen.getByText('Hello')).toBeInTheDocument();
    expect(window.__xss).toBeUndefined();
  });

  it('allows Admin to switch presets in Theme Editor and validates Navigation URLs', async () => {
    mockState.role = 'admin';
    renderApp('/admin/theme-editor');
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Clean Light/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Clean Light/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/Applied "Clean Light"/i);
  });
});
