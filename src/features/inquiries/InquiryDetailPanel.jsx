import { useEffect, useState } from 'react';
import { Calendar, Mail, MessageSquarePlus, Phone, User, X } from 'lucide-react';
import Button from '@/components/common/Button';
import {
  getStatusMeta,
  INQUIRY_PRIORITIES,
  INQUIRY_STATUSES,
} from '@/config/inquiries';
import { PERMISSIONS } from '@/config/roles';
import { useAuth } from '@/context/AuthContext';
import {
  addInquiryNote,
  subscribeToInquiryActivity,
  subscribeToInquiryNotes,
  updateInquiryFields,
} from '@/services/firebase/inquiryService';

function formatTimestamp(ts) {
  if (!ts) return 'Just now';
  if (typeof ts.toDate === 'function') return ts.toDate().toLocaleString();
  return new Date(ts).toLocaleString();
}

export default function InquiryDetailPanel({ inquiry, teamMembers = [], onClose }) {
  const { user, can } = useAuth();
  const canWrite = can(PERMISSIONS.INQUIRIES_WRITE);

  const [notes, setNotes] = useState([]);
  const [activity, setActivity] = useState([]);
  const [noteText, setNoteText] = useState('');
  const [followUpDate, setFollowUpDate] = useState(inquiry?.followUpDate || '');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!inquiry?.id) return;
    setFollowUpDate(inquiry.followUpDate || '');
    const unsubNotes = subscribeToInquiryNotes(inquiry.id, setNotes, (e) =>
      setErrorMsg(e?.message || 'Unable to load notes.')
    );
    const unsubAct = subscribeToInquiryActivity(inquiry.id, setActivity);
    return () => {
      unsubNotes();
      unsubAct();
    };
  }, [inquiry?.id, inquiry?.followUpDate]);

  if (!inquiry) return null;

  const statusMeta = getStatusMeta(inquiry.status);

  const handleFieldChange = async (field, value) => {
    if (!canWrite) return;
    setSaving(true);
    setErrorMsg('');
    try {
      const updates = { [field]: value };
      if (field === 'assignedTo') {
        const member = teamMembers.find((m) => m.uid === value || m.id === value);
        updates.assignedToEmail = member?.email || null;
      }
      await updateInquiryFields(inquiry.id, updates, user);
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to update inquiry.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!canWrite || !noteText.trim()) return;
    setSaving(true);
    setErrorMsg('');
    try {
      await addInquiryNote(inquiry.id, noteText, user);
      setNoteText('');
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to add internal note.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Inquiry details for ${inquiry.name}`}
      className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 space-y-6"
    >
      <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-bold text-white">{inquiry.name}</h2>
            <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusMeta.badgeClass}`}>
              {statusMeta.label}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Submitted: {formatTimestamp(inquiry.createdAt)} • Service:{' '}
            <span className="text-sky-400">{inquiry.service}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close inquiry details"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {errorMsg && (
        <p role="alert" className="text-xs text-rose-400 bg-rose-950/30 border border-rose-500/30 rounded-lg px-3 py-2">
          {errorMsg}
        </p>
      )}

      {/* Customer Info & Requirements */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-sm">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Contact Details
          </h3>
          <p className="flex items-center gap-2 text-slate-200">
            <Mail className="h-4 w-4 text-sky-400" />
            <span>{inquiry.email}</span>
          </p>
          <p className="flex items-center gap-2 text-slate-200">
            <Phone className="h-4 w-4 text-sky-400" />
            <span>{inquiry.phone}</span>
          </p>
          <p className="text-xs text-slate-400">
            Preferred Contact:{' '}
            <span className="capitalize text-slate-200">{inquiry.preferredContact || 'either'}</span>
          </p>
          <p className="text-xs text-slate-400">
            Budget:{' '}
            <span className="text-slate-200">{inquiry.budget || 'Not specified'}</span>
          </p>
        </div>

        {/* Workflow Controls */}
        <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-xs">
          <h3 className="font-semibold uppercase tracking-wider text-slate-400">
            CRM Workflow
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="detail-status" className="block text-slate-400 mb-1">
                Status
              </label>
              <select
                id="detail-status"
                value={inquiry.status}
                disabled={!canWrite || saving}
                onChange={(e) => handleFieldChange('status', e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white"
              >
                {INQUIRY_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="detail-priority" className="block text-slate-400 mb-1">
                Priority
              </label>
              <select
                id="detail-priority"
                value={inquiry.priority || 'normal'}
                disabled={!canWrite || saving}
                onChange={(e) => handleFieldChange('priority', e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white"
              >
                {INQUIRY_PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="detail-assigned" className="block text-slate-400 mb-1">
                Assigned To
              </label>
              <select
                id="detail-assigned"
                value={inquiry.assignedTo || ''}
                disabled={!canWrite || saving}
                onChange={(e) => handleFieldChange('assignedTo', e.target.value || null)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white"
              >
                <option value="">Unassigned</option>
                {teamMembers.map((m) => (
                  <option key={m.uid || m.id} value={m.uid || m.id}>
                    {m.email} ({m.role})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="detail-followup" className="block text-slate-400 mb-1">
                Follow-Up Date
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="detail-followup"
                  type="date"
                  value={followUpDate}
                  disabled={!canWrite || saving}
                  onChange={(e) => {
                    setFollowUpDate(e.target.value);
                    handleFieldChange('followUpDate', e.target.value);
                  }}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Project Message */}
      <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Project Requirements
        </h3>
        <p className="text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">
          {inquiry.message}
        </p>
      </div>

      {/* Internal Notes & Activity History */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Internal Notes (Private)
          </h3>
          {canWrite && (
            <form onSubmit={handleAddNote} className="flex gap-2">
              <input
                type="text"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Add internal follow-up note..."
                aria-label="Internal note"
                className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
              <Button type="submit" size="sm" disabled={saving || !noteText.trim()}>
                <MessageSquarePlus className="h-4 w-4" />
                Add
              </Button>
            </form>
          )}
          {notes.length === 0 ? (
            <p className="text-xs text-slate-500">No internal notes yet.</p>
          ) : (
            <ul className="space-y-2 max-h-48 overflow-y-auto">
              {notes.map((n) => (
                <li
                  key={n.id}
                  className="rounded-lg border border-slate-800 bg-slate-950 p-3 text-xs space-y-1"
                >
                  <p className="text-slate-200">{n.text}</p>
                  <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                    <User className="h-3 w-3" /> {n.authorEmail} • {formatTimestamp(n.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Activity History
          </h3>
          {activity.length === 0 ? (
            <p className="text-xs text-slate-500">No recorded activity yet.</p>
          ) : (
            <ul className="space-y-2 max-h-56 overflow-y-auto">
              {activity.map((act) => (
                <li
                  key={act.id}
                  className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-xs space-y-1"
                >
                  <p className="text-slate-200">{act.summary}</p>
                  <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                    <Calendar className="h-3 w-3" /> {act.actorEmail} •{' '}
                    {formatTimestamp(act.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
