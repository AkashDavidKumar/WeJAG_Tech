import { useEffect, useState } from 'react';
import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { AlertTriangle, Search, ShieldAlert } from 'lucide-react';
import { EmptyState, ErrorState, LoadingSkeleton } from '@/components/common/StateFeedback';
import { useAuth } from '@/context/AuthContext';
import { db } from '@/services/firebase/config';

function formatTime(ts) {
  if (!ts) return '—';
  if (typeof ts.toDate === 'function') return ts.toDate().toLocaleString();
  return new Date(ts).toLocaleString();
}

export default function AuditLogsPage() {
  const { isFirebaseConfigured } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!isFirebaseConfigured || !db) {
      setLoading(false);
      return;
    }
    let active = true;
    async function loadLogs() {
      try {
        const q = query(collection(db, 'auditLogs'), orderBy('timestamp', 'desc'), limit(100));
        const snap = await getDocs(q);
        if (active) {
          setLogs(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        }
      } catch (err) {
        if (active) setError(err?.message || 'Unable to load audit logs.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadLogs();
    return () => {
      active = false;
    };
  }, [isFirebaseConfigured]);

  const filtered = logs.filter((log) => {
    const q = searchTerm.toLowerCase();
    if (!q) return true;
    return (
      log.action?.toLowerCase().includes(q) ||
      log.summary?.toLowerCase().includes(q) ||
      log.entityType?.toLowerCase().includes(q) ||
      log.actorUid?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <ShieldAlert className="h-4 w-4 text-sky-400" aria-hidden="true" />
          <span>Immutable security &amp; administrative audit trail (read-only).</span>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" aria-hidden="true" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search audit logs..."
            aria-label="Search audit logs"
            className="w-full rounded-lg border border-slate-700 bg-slate-900 pl-9 pr-3 py-2 text-xs text-white"
          />
        </div>
      </div>

      {!isFirebaseConfigured ? (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-950/20 p-6 flex items-start gap-3 text-sm text-amber-200">
          <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-300">Firebase Not Configured</p>
            <p className="mt-1 text-xs text-amber-200/80">
              Configure <code>.env.local</code> and deploy Cloud Functions to view live server
              audit logs.
            </p>
          </div>
        </div>
      ) : loading ? (
        <LoadingSkeleton rows={3} />
      ) : error ? (
        <ErrorState description={error} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No audit logs recorded"
          description="Security-sensitive events such as team invitations, role changes, and assignments appear here."
        />
      ) : (
        <>
          <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/50">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 bg-slate-900 uppercase text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Action</th>
                  <th className="px-5 py-3.5">Summary</th>
                  <th className="px-5 py-3.5">Entity</th>
                  <th className="px-5 py-3.5">Actor UID</th>
                  <th className="px-5 py-3.5">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filtered.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-800/30">
                    <td className="px-5 py-3 font-mono text-sky-400">{log.action}</td>
                    <td className="px-5 py-3 text-slate-200">{log.summary}</td>
                    <td className="px-5 py-3 text-slate-400">{log.entityType}</td>
                    <td className="px-5 py-3 font-mono text-slate-400">{log.actorUid || 'system'}</td>
                    <td className="px-5 py-3 text-slate-400">{formatTime(log.timestamp)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="md:hidden space-y-3">
            {filtered.map((log) => (
              <div
                key={log.id}
                className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-1.5 text-xs"
              >
                <p className="font-mono font-semibold text-sky-400">{log.action}</p>
                <p className="text-slate-200">{log.summary}</p>
                <p className="text-slate-400">
                  {log.entityType} • {formatTime(log.timestamp)}
                </p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
