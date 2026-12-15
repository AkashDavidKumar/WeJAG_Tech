import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Bell, BellRing, Check, CheckCheck, Save } from 'lucide-react';
import Button from '@/components/common/Button';
import { EmptyState, ErrorState, LoadingSkeleton } from '@/components/common/StateFeedback';
import { useAuth } from '@/context/AuthContext';
import {
  DEFAULT_NOTIFICATION_PREFS,
  getNotificationPreferences,
  markAllNotificationsRead,
  markNotificationRead,
  registerFcmDeviceToken,
  saveNotificationPreferences,
  subscribeToNotifications,
} from '@/services/firebase/notificationService';
import { isReadOnlyRole } from '@/utils/permissions';

const CATEGORY_OPTIONS = [
  { value: 'all', label: 'All Notifications' },
  { value: 'new_inquiry', label: 'New Inquiries' },
  { value: 'inquiry_assigned', label: 'Assignments' },
  { value: 'inquiry_updated', label: 'Status Updates' },
  { value: 'team_invite', label: 'Team Invitations' },
  { value: 'system', label: 'System Alerts' },
];

function formatDate(ts) {
  if (!ts) return 'Just now';
  if (typeof ts.toDate === 'function') return ts.toDate().toLocaleString();
  return new Date(ts).toLocaleString();
}

export default function NotificationsPage() {
  const { user, role, isFirebaseConfigured } = useAuth();
  const isViewer = isReadOnlyRole(role);

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [error, setError] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState('all');

  const [prefs, setPrefs] = useState(DEFAULT_NOTIFICATION_PREFS);
  const [prefStatus, setPrefStatus] = useState('');
  const [prefError, setPrefError] = useState('');
  const [savingPrefs, setSavingPrefs] = useState(false);

  useEffect(() => {
    if (!isFirebaseConfigured || !user?.uid) {
      setLoading(false);
      return;
    }

    const unsub = subscribeToNotifications(
      user.uid,
      (data) => {
        setNotifications(data);
        setLoading(false);
      },
      (err) => {
        setError(err?.message || 'Unable to load notifications.');
        setLoading(false);
      }
    );

    getNotificationPreferences(user.uid)
      .then(setPrefs)
      .catch(() => {});

    return () => unsub();
  }, [isFirebaseConfigured, user?.uid]);

  const unreadCount = notifications.filter((n) => !(n.readBy || []).includes(user?.uid)).length;
  const filtered =
    categoryFilter === 'all'
      ? notifications
      : notifications.filter((n) => n.type === categoryFilter);

  const handleSavePrefs = async () => {
    if (isViewer) return;
    setPrefError('');
    setPrefStatus('');
    setSavingPrefs(true);
    try {
      await saveNotificationPreferences(user?.uid, prefs);
      setPrefStatus('Notification preferences saved.');
    } catch (err) {
      setPrefError(err?.message || 'Failed to save preferences.');
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleEnablePush = async () => {
    if (isViewer) return;
    setPrefError('');
    setPrefStatus('');
    try {
      await registerFcmDeviceToken(user?.uid);
      const next = { ...prefs, pushEnabled: true };
      setPrefs(next);
      await saveNotificationPreferences(user?.uid, next);
      setPrefStatus('Browser push notifications enabled for this device.');
    } catch (err) {
      setPrefError(err?.message || 'Unable to enable browser push notifications.');
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3 items-start">
      {/* Left 2 Columns: Notification Feed */}
      <section className="lg:col-span-2 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/50 p-4">
          <div className="flex items-center gap-3">
            <Bell className="h-5 w-5 text-sky-400" aria-hidden="true" />
            <span className="text-sm font-semibold text-white">
              Unread: <span className="text-sky-400">{unreadCount}</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter notifications by category"
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white"
            >
              {CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            {unreadCount > 0 && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => markAllNotificationsRead(notifications, user?.uid)}
              >
                <CheckCheck className="h-4 w-4" />
                Mark All Read
              </Button>
            )}
          </div>
        </div>

        {!isFirebaseConfigured ? (
          <div className="rounded-2xl border border-amber-500/30 bg-amber-950/20 p-6 flex items-start gap-3 text-sm text-amber-200">
            <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-300">Firebase Not Configured</p>
              <p className="mt-1 text-xs text-amber-200/80">
                Configure <code>.env.local</code> to receive live in-app and browser push
                notifications.
              </p>
            </div>
          </div>
        ) : loading ? (
          <LoadingSkeleton rows={3} />
        ) : error ? (
          <ErrorState description={error} />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No notifications"
            description="You are all caught up. Alerts for new inquiries and assignments appear here."
          />
        ) : (
          <ul className="space-y-3">
            {filtered.map((item) => {
              const isRead = (item.readBy || []).includes(user?.uid);
              return (
                <li
                  key={item.id}
                  className={`rounded-2xl border p-4 space-y-2 transition-colors ${
                    isRead
                      ? 'border-slate-800 bg-slate-900/40'
                      : 'border-sky-500/40 bg-slate-900/80'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        {!isRead && (
                          <span className="h-2 w-2 rounded-full bg-sky-400" aria-label="Unread" />
                        )}
                        <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                      </div>
                      <p className="text-xs text-slate-300">{item.message}</p>
                      <p className="text-[11px] text-slate-500">{formatDate(item.createdAt)}</p>
                    </div>

                    {!isRead && (
                      <button
                        type="button"
                        onClick={() => markNotificationRead(item.id, user?.uid)}
                        aria-label={`Mark ${item.title} as read`}
                        className="shrink-0 rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-300 hover:border-sky-400 hover:text-white cursor-pointer inline-flex items-center gap-1"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Read
                      </button>
                    )}
                  </div>

                  {item.relatedInquiryId && (
                    <div className="pt-1">
                      <Link
                        to="/admin/inquiries"
                        className="text-xs font-medium text-sky-400 hover:underline"
                      >
                        View in Inquiries CRM &rarr;
                      </Link>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Right Column: Notification Preferences */}
      <aside className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <BellRing className="h-4 w-4 text-sky-400" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-white">Notification Preferences</h2>
        </div>

        {prefStatus && (
          <p role="status" className="text-xs text-emerald-400">
            {prefStatus}
          </p>
        )}
        {prefError && (
          <p role="alert" className="text-xs text-rose-400">
            {prefError}
          </p>
        )}

        <div className="space-y-3 text-xs text-slate-300">
          {[
            { key: 'emailEnabled', label: 'Email Notifications' },
            { key: 'pushEnabled', label: 'Browser Push Notifications' },
            { key: 'newInquiryAlerts', label: 'New Inquiry Alerts' },
            { key: 'assignmentAlerts', label: 'Inquiry Assignment Alerts' },
            { key: 'systemAlerts', label: 'Important System Alerts' },
          ].map((item) => (
            <label key={item.key} className="flex items-center justify-between gap-2 cursor-pointer">
              <span>{item.label}</span>
              <input
                type="checkbox"
                checked={Boolean(prefs[item.key])}
                disabled={isViewer}
                onChange={(e) => setPrefs((p) => ({ ...p, [item.key]: e.target.checked }))}
                className="h-4 w-4 rounded border-slate-600 bg-slate-950 text-sky-500"
              />
            </label>
          ))}
        </div>

        {!isViewer && (
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <Button
              size="sm"
              variant="outline"
              className="w-full"
              onClick={handleEnablePush}
              disabled={!isFirebaseConfigured}
            >
              <BellRing className="h-3.5 w-3.5" />
              Enable Browser Push
            </Button>
            <Button
              size="sm"
              className="w-full"
              onClick={handleSavePrefs}
              disabled={savingPrefs || !isFirebaseConfigured}
            >
              <Save className="h-3.5 w-3.5" />
              Save Preferences
            </Button>
          </div>
        )}
      </aside>
    </div>
  );
}
