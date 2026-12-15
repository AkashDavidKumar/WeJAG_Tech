import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../src/App.jsx';
import { escapeCsvCell, generateInquiriesCsv } from '../src/config/inquiries.js';
import { AuthProvider } from '../src/context/AuthContext.jsx';
import { SiteContentProvider } from '../src/context/SiteContentContext.jsx';
import { ThemeProvider } from '../src/context/ThemeContext.jsx';

const mockUpdateInquiryFields = vi.fn(async () => {});
const mockAddInquiryNote = vi.fn(async () => {});
const mockSubmitPublicInquiry = vi.fn(async () => ({ id: 'inq_new', status: 'new' }));

const mockCrmState = {
  user: { uid: 's1', email: 'sales@wejag.com', emailVerified: true },
  role: 'sales',
  isConfigured: true,
  inquiries: [
    {
      id: 'inq-1',
      name: 'Alice Client',
      email: 'alice@example.com',
      phone: '+91 99999 11111',
      service: 'Website Development',
      budget: '$1,000 - $5,000',
      preferredContact: 'email',
      message: 'Need a responsive company website.',
      status: 'new',
      priority: 'high',
      assignedTo: null,
      createdAt: Date.now(),
    },
    {
      id: 'inq-2',
      name: 'Bob Mobile',
      email: 'bob@example.com',
      phone: '+91 88888 22222',
      service: 'Android Application Development',
      budget: '$5,000 - $15,000',
      preferredContact: 'phone',
      message: 'Looking for an Android companion app.',
      status: 'completed',
      priority: 'normal',
      assignedTo: 's1',
      createdAt: Date.now() - 100000,
    },
  ],
};

vi.mock('@/services/firebase/config', () => ({
  get isFirebaseConfigured() {
    return mockCrmState.isConfigured;
  },
  app: null,
  auth: null,
  db: null,
  storage: null,
  functions: null,
}));

vi.mock('@/services/firebase/authService', () => ({
  subscribeToAuthState: (cb) => {
    cb(mockCrmState.user);
    return () => {};
  },
  getUserClaimsRole: async () => mockCrmState.role,
  loginWithEmail: async () => mockCrmState.user,
  logoutUser: async () => {},
  requestPasswordReset: async () => {},
  resendVerificationEmail: async () => {},
  mapAuthError: (err) => err?.message || 'Auth error',
}));

vi.mock('@/services/firebase/inquiryService', () => ({
  submitPublicInquiry: (...args) => mockSubmitPublicInquiry(...args),
  subscribeToInquiries: (onData) => {
    onData(mockCrmState.inquiries);
    return () => {};
  },
  computeInquiryStats: (list) => ({
    total: list.length,
    newCount: list.filter((i) => i.status === 'new').length,
    inProgressCount: list.filter((i) => i.status === 'in_progress').length,
    completedCount: list.filter((i) => i.status === 'completed').length,
  }),
  updateInquiryFields: (...args) => mockUpdateInquiryFields(...args),
  subscribeToInquiryNotes: (_id, onData) => {
    onData([{ id: 'n1', text: 'Initial call scheduled', authorEmail: 'sales@wejag.com' }]);
    return () => {};
  },
  addInquiryNote: (...args) => mockAddInquiryNote(...args),
  subscribeToInquiryActivity: (_id, onData) => {
    onData([{ id: 'a1', summary: 'Inquiry submitted via website contact form', actorEmail: 'alice@example.com' }]);
    return () => {};
  },
  listAssignableTeamMembers: async () => [
    { uid: 's1', email: 'sales@wejag.com', role: 'sales', status: 'active' },
  ],
}));

function renderAt(entry) {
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

describe('Phase 5 Inquiry Management & CRM', () => {
  beforeEach(() => {
    mockCrmState.user = { uid: 's1', email: 'sales@wejag.com', emailVerified: true };
    mockCrmState.role = 'sales';
    mockCrmState.isConfigured = true;
    mockUpdateInquiryFields.mockClear();
    mockAddInquiryNote.mockClear();
  });

  it('neutralizes CSV formula injection in exported inquiries', () => {
    expect(escapeCsvCell('=CMD("calc")')).toBe('"\'=CMD(""calc"")"');
    expect(escapeCsvCell('+1234')).toBe('"\'+1234"');
    const csv = generateInquiriesCsv([
      {
        id: '1',
        name: '=HYPERLINK("http://evil")',
        email: 'a@b.com',
        phone: '1234567',
        service: 'Web',
        status: 'new',
        priority: 'normal',
        message: 'Hello',
      },
    ]);
    expect(csv).toContain('"\'=HYPERLINK');
  });

  it('denies Editor access to /admin/inquiries', async () => {
    mockCrmState.role = 'editor';
    renderAt('/admin/inquiries');
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Insufficient Permissions/i })).toBeInTheDocument();
    });
  });

  it('allows Sales to search, filter, open detail view, update status, and add internal notes', async () => {
    renderAt('/admin/inquiries');
    await waitFor(() => {
      expect(screen.getAllByText('Alice Client').length).toBeGreaterThan(0);
    });

    // Filter by search
    fireEvent.change(screen.getByLabelText(/Search inquiries/i), { target: { value: 'Bob' } });
    expect(screen.queryByText('Alice Client')).not.toBeInTheDocument();
    expect(screen.getAllByText('Bob Mobile').length).toBeGreaterThan(0);

    // Clear search and open Alice detail view
    fireEvent.change(screen.getByLabelText(/Search inquiries/i), { target: { value: '' } });
    fireEvent.click(screen.getAllByRole('button', { name: /^View$/i })[0]);

    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });
    expect(screen.getByText('Initial call scheduled')).toBeInTheDocument();

    // Update status
    fireEvent.change(screen.getByLabelText(/^Status$/i), { target: { value: 'contacted' } });
    await waitFor(() => {
      expect(mockUpdateInquiryFields).toHaveBeenCalledWith(
        'inq-1',
        { status: 'contacted' },
        mockCrmState.user
      );
    });

    // Add internal note
    fireEvent.change(screen.getByLabelText(/Internal note/i), {
      target: { value: 'Sent proposal PDF' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Add$/i }));
    await waitFor(() => {
      expect(mockAddInquiryNote).toHaveBeenCalledWith(
        'inq-1',
        'Sent proposal PDF',
        mockCrmState.user
      );
    });
  });

  it('restricts Viewer to read-only inquiry details', async () => {
    mockCrmState.role = 'viewer';
    renderAt('/admin/inquiries');
    await waitFor(() => {
      expect(screen.getAllByText('Alice Client').length).toBeGreaterThan(0);
    });
    fireEvent.click(screen.getAllByRole('button', { name: /^View$/i })[0]);

    await waitFor(() => {
      expect(screen.getByLabelText(/^Status$/i)).toBeDisabled();
    });
    expect(screen.queryByLabelText(/Internal note/i)).not.toBeInTheDocument();
  });
});
