import fs from 'fs';
import path from 'path';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../src/App.jsx';
import { AuthProvider } from '../src/context/AuthContext.jsx';
import { SiteContentProvider } from '../src/context/SiteContentContext.jsx';
import { ThemeProvider } from '../src/context/ThemeContext.jsx';
import { sanitizeHtml } from '../src/utils/sanitize.js';
import { isSafeUrl, validateMediaFile } from '../src/utils/cmsValidation.js';
import { escapeCsvCell } from '../src/config/inquiries.js';

const mockSecState = {
  user: { uid: 'u1', email: 'editor@wejag.com', emailVerified: true },
  role: 'editor',
  isConfigured: true,
};

vi.mock('@/services/firebase/config', () => ({
  get isFirebaseConfigured() {
    return mockSecState.isConfigured;
  },
  app: null,
  auth: null,
  db: null,
  storage: null,
  functions: null,
}));

vi.mock('@/services/firebase/authService', () => ({
  subscribeToAuthState: (cb) => {
    cb(mockSecState.user);
    return () => {};
  },
  getUserClaimsRole: async () => mockSecState.role,
  loginWithEmail: async () => mockSecState.user,
  logoutUser: async () => {},
  requestPasswordReset: async () => {},
  resendVerificationEmail: async () => {},
  mapAuthError: (err) => err?.message || 'Auth error',
}));

describe('Phase 7 Security Hardening Suite', () => {
  beforeEach(() => {
    mockSecState.user = { uid: 'u1', email: 'user@wejag.com', emailVerified: true };
    mockSecState.role = 'editor';
  });

  it('strips XSS vectors from rich text HTML', () => {
    const clean = sanitizeHtml(
      '<p>Safe</p><img src=x onerror="alert(1)"><script>alert(2)</script><a href="javascript:alert(3)">click</a><iframe src="https://evil.com"></iframe>'
    );
    expect(clean).toContain('<p>Safe</p>');
    expect(clean).not.toContain('<script');
    expect(clean).not.toContain('onerror');
    expect(clean).not.toContain('javascript:');
    expect(clean).not.toContain('<iframe');
  });

  it('blocks unsafe URLs, malicious file uploads, and CSV formula injection', () => {
    expect(isSafeUrl('vbscript:msgbox(1)')).toBe(false);
    expect(isSafeUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeUrl('//evil.com/phish')).toBe(false);
    expect(validateMediaFile({ type: 'application/x-msdownload', size: 100 }).valid).toBe(false);
    expect(escapeCsvCell('@SUM(1+1)')).toBe('"\'@SUM(1+1)"');
  });

  it('enforces strict Firestore and Storage rules in rule files', () => {
    const firestoreRules = fs.readFileSync(path.resolve('firestore.rules'), 'utf8');
    const storageRules = fs.readFileSync(path.resolve('storage.rules'), 'utf8');
    const firebaseJson = JSON.parse(fs.readFileSync(path.resolve('firebase.json'), 'utf8'));

    expect(firestoreRules).toContain('match /teamMembers/{memberId}');
    expect(firestoreRules).toContain('allow write: if false;');
    expect(firestoreRules).toContain('match /inquiryRateLimits/{rateKey}');
    expect(firestoreRules).toContain('match /emailLogs/{logId}');
    expect(firestoreRules).toContain('match /auditLogs/{logId}');

    expect(storageRules).toContain('isValidRasterImage()');
    expect(storageRules).toContain('isAdminOrOwner() && isValidSvg()');

    const headers = firebaseJson.hosting.headers[0].headers.map((h) => h.key);
    expect(headers).toContain('X-Content-Type-Options');
    expect(headers).toContain('X-Frame-Options');
    expect(headers).toContain('Strict-Transport-Security');
  });

  it('blocks Editor, Sales, and Viewer from /admin/audit-logs while allowing Admin', async () => {
    for (const deniedRole of ['editor', 'sales', 'viewer']) {
      mockSecState.role = deniedRole;
      const { unmount } = render(
        <ThemeProvider>
          <SiteContentProvider>
            <AuthProvider>
              <MemoryRouter initialEntries={['/admin/audit-logs']}>
                <AppRoutes />
              </MemoryRouter>
            </AuthProvider>
          </SiteContentProvider>
        </ThemeProvider>
      );
      await waitFor(() => {
        expect(screen.getByRole('heading', { name: /Insufficient Permissions/i })).toBeInTheDocument();
      });
      unmount();
    }

    mockSecState.role = 'admin';
    render(
      <ThemeProvider>
        <SiteContentProvider>
          <AuthProvider>
            <MemoryRouter initialEntries={['/admin/audit-logs']}>
              <AppRoutes />
            </MemoryRouter>
          </AuthProvider>
        </SiteContentProvider>
      </ThemeProvider>
    );
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Audit Logs/i })).toBeInTheDocument();
    });
  });
});
