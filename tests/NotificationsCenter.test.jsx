import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../src/App.jsx';
import { AuthProvider } from '../src/context/AuthContext.jsx';
import { SiteContentProvider } from '../src/context/SiteContentContext.jsx';
import { ThemeProvider } from '../src/context/ThemeContext.jsx';

const mockMarkRead = vi.fn(async () => {});
const mockMarkAllRead = vi.fn(async () => {});
const mockSavePrefs = vi.fn(async () => {});
const mockRegisterPush = vi.fn(async () => 'fcm-token-123');

const mockNotifState = {
  user: { uid: 'u1', email: 'sales@wejag.com', emailVerified: true },
  role: 'sales',
  isConfigured: true,
  items: [
    {
      id: 'n1',
      type: 'new_inquiry',
      title: 'New Inquiry: Web Development',
      message: 'Alice submitted an inquiry.',
      recipientUids: ['u1'],
      relatedInquiryId: 'inq-1',
      readBy: [],
      createdAt: Date.now(),
    },
    {
      id: 'n2',
      type: 'inquiry_assigned',
      title: 'Inquiry Assigned',
      message: 'Assigned to you.',
      recipientUids: ['u1'],
      relatedInquiryId: 'inq-2',
      readBy: ['u1'],
      createdAt: Date.now() - 10000,
    },
  ],
};

vi.mock('@/services/firebase/config', () => ({
  get isFirebaseConfigured() {
    return mockNotifState.isConfigured;
  },
  app: null,
  auth: null,
  db: null,
  storage: null,
  functions: null,
}));

vi.mock('@/services/firebase/authService', () => ({
  subscribeToAuthState: (cb) => {
    cb(mockNotifState.user);
    return () => {};
  },
  getUserClaimsRole: async () => mockNotifState.role,
  loginWithEmail: async () => mockNotifState.user,
  logoutUser: async () => {},
  requestPasswordReset: async () => {},
  resendVerificationEmail: async () => {},
  mapAuthError: (err) => err?.message || 'Auth error',
}));

vi.mock('@/services/firebase/notificationService', () => ({
  DEFAULT_NOTIFICATION_PREFS: {
    emailEnabled: true,
    pushEnabled: false,
    newInquiryAlerts: true,
    assignmentAlerts: true,
    systemAlerts: true,
  },
  subscribeToNotifications: (_uid, onData) => {
    onData(mockNotifState.items);
    return () => {};
  },
  markNotificationRead: (...args) => mockMarkRead(...args),
  markAllNotificationsRead: (...args) => mockMarkAllRead(...args),
  getNotificationPreferences: async () => ({
    emailEnabled: true,
    pushEnabled: false,
    newInquiryAlerts: true,
    assignmentAlerts: true,
    systemAlerts: true,
  }),
  saveNotificationPreferences: (...args) => mockSavePrefs(...args),
  registerFcmDeviceToken: (...args) => mockRegisterPush(...args),
}));

function renderNotifications() {
  return render(
    <ThemeProvider>
      <SiteContentProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={['/admin/notifications']}>
            <AppRoutes />
          </MemoryRouter>
        </AuthProvider>
      </SiteContentProvider>
    </ThemeProvider>
  );
}

describe('Phase 6 Notification Center & Preferences', () => {
  beforeEach(() => {
    mockNotifState.role = 'sales';
    mockMarkRead.mockClear();
    mockMarkAllRead.mockClear();
    mockSavePrefs.mockClear();
    mockRegisterPush.mockClear();
  });

  it('displays unread notifications, supports mark read, mark all read, and push opt-in', async () => {
    renderNotifications();
    await waitFor(() => {
      expect(screen.getByText('New Inquiry: Web Development')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Mark New Inquiry: Web Development as read/i }));
    await waitFor(() => {
      expect(mockMarkRead).toHaveBeenCalledWith('n1', 'u1');
    });

    fireEvent.click(screen.getByRole('button', { name: /Mark All Read/i }));
    await waitFor(() => {
      expect(mockMarkAllRead).toHaveBeenCalledTimes(1);
    });

    fireEvent.click(screen.getByRole('button', { name: /Enable Browser Push/i }));
    await waitFor(() => {
      expect(mockRegisterPush).toHaveBeenCalledWith('u1');
      expect(mockSavePrefs).toHaveBeenCalled();
    });
  });

  it('enforces read-only notification preferences for Viewer role', async () => {
    mockNotifState.role = 'viewer';
    renderNotifications();
    await waitFor(() => {
      expect(screen.getByText('New Inquiry: Web Development')).toBeInTheDocument();
    });

    expect(screen.queryByRole('button', { name: /Save Preferences/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Enable Browser Push/i })).not.toBeInTheDocument();
  });
});
