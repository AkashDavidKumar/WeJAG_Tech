import { useEffect, useState } from 'react';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { AlertTriangle, Shield, UserPlus } from 'lucide-react';
import Button from '@/components/common/Button';
import { EmptyState, ErrorState, LoadingSkeleton } from '@/components/common/StateFeedback';
import { PERMISSIONS } from '@/config/roles';
import { useAuth } from '@/context/AuthContext';
import { db, isFirebaseConfigured } from '@/services/firebase/config';
import { getRoleLabel } from '@/utils/permissions';

export default function TeamPage() {
  const { can } = useAuth();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [error, setError] = useState(null);
  const [showInviteNote, setShowInviteNote] = useState(false);

  const canInvite = can(PERMISSIONS.TEAM_INVITE);
  const canSuspend = can(PERMISSIONS.TEAM_SUSPEND);

  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;

    let active = true;
    async function loadTeam() {
      try {
        const q = query(collection(db, 'teamMembers'), orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        if (!active) return;
        setMembers(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
      } catch (err) {
        if (!active) return;
        setError(err?.message || 'Unable to load team members.');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadTeam();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Shield className="h-4 w-4 text-sky-400" aria-hidden="true" />
          <span>Role changes and invitations are enforced via Firebase Custom Claims &amp; Cloud Functions.</span>
        </div>
        {canInvite && (
          <Button size="sm" onClick={() => setShowInviteNote((p) => !p)}>
            <UserPlus className="h-4 w-4" />
            Invite Team Member
          </Button>
        )}
      </div>

      {showInviteNote && (
        <div className="rounded-xl border border-sky-500/30 bg-sky-950/20 p-4 text-xs text-sky-200 space-y-1">
          <p className="font-semibold text-sky-300">Server-Side Invitation Foundation</p>
          <p>
            Inviting team members and assigning roles calls the trusted{' '}
            <code>inviteTeamMember</code> Cloud Function (requires Firebase Blaze plan deployment).
            Client-side role assignment is intentionally blocked by Security Rules.
          </p>
        </div>
      )}

      {!isFirebaseConfigured ? (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-950/20 p-6 flex items-start gap-3 text-sm text-amber-200">
          <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-300">Firebase Not Configured</p>
            <p className="mt-1 text-xs text-amber-200/80">
              Configure <code>.env.local</code> and deploy Firestore to view live{' '}
              <code>teamMembers</code> records.
            </p>
          </div>
        </div>
      ) : loading ? (
        <LoadingSkeleton rows={3} />
      ) : error ? (
        <ErrorState description={error} />
      ) : members.length === 0 ? (
        <EmptyState
          title="No team members found"
          description="Provision the initial Owner account using the admin bootstrap script to populate teamMembers."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/50">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 bg-slate-900 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-5 py-3.5">Email</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Status</th>
                {canSuspend && <th className="px-5 py-3.5 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {members.map((member) => (
                <tr key={member.id} className="hover:bg-slate-800/30">
                  <td className="px-5 py-3.5 font-medium text-white">{member.email}</td>
                  <td className="px-5 py-3.5">
                    <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 text-xs font-medium text-sky-400">
                      {getRoleLabel(member.role)}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 capitalize text-slate-300">
                    {member.status || 'active'}
                  </td>
                  {canSuspend && (
                    <td className="px-5 py-3.5 text-right text-xs text-slate-400">
                      Managed via Cloud Functions
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
