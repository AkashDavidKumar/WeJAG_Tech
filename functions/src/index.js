import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { HttpsError, onCall } from 'firebase-functions/v2/https';

initializeApp();

const adminAuth = getAuth();
const db = getFirestore();

const ALLOWED_ROLES = ['owner', 'admin', 'editor', 'sales', 'viewer'];
const ADMIN_ASSIGNABLE_ROLES = ['editor', 'sales', 'viewer'];

function assertAuthorizedCaller(request, allowedCallerRoles) {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Authentication is required.');
  }
  const callerRole = request.auth.token?.role;
  if (!callerRole || !allowedCallerRoles.includes(callerRole)) {
    throw new HttpsError('permission-denied', 'Insufficient permissions.');
  }
  return callerRole;
}

function assertCanAssignRole(callerRole, targetRole) {
  if (!ALLOWED_ROLES.includes(targetRole)) {
    throw new HttpsError('invalid-argument', 'Invalid role specified.');
  }
  if (callerRole === 'owner') return;
  if (callerRole === 'admin' && ADMIN_ASSIGNABLE_ROLES.includes(targetRole)) return;
  throw new HttpsError('permission-denied', 'You cannot assign this role.');
}

async function writeAuditLog(actorUid, action, entityType, entityId, summary) {
  await db.collection('auditLogs').add({
    actorUid,
    action,
    entityType,
    entityId,
    summary,
    timestamp: FieldValue.serverTimestamp(),
  });
}

export const inviteTeamMember = onCall(async (request) => {
  const callerRole = assertAuthorizedCaller(request, ['owner', 'admin']);
  const { email, name = '', role } = request.data || {};

  if (!email || typeof email !== 'string') {
    throw new HttpsError('invalid-argument', 'A valid email address is required.');
  }
  assertCanAssignRole(callerRole, role);

  const normalizedEmail = email.trim().toLowerCase();
  let existingUser = null;
  try {
    existingUser = await adminAuth.getUserByEmail(normalizedEmail);
  } catch (err) {
    if (err?.code !== 'auth/user-not-found') {
      throw new HttpsError('internal', 'Unable to verify user existence.');
    }
  }

  if (existingUser) {
    throw new HttpsError(
      'already-exists',
      'A user with this email already exists. Use updateTeamMemberRole to manage existing members.'
    );
  }

  const userRecord = await adminAuth.createUser({
    email: normalizedEmail,
    displayName: name.trim(),
    emailVerified: false,
  });

  await adminAuth.setCustomUserClaims(userRecord.uid, { role });
  await db.collection('teamMembers').doc(userRecord.uid).set(
    {
      uid: userRecord.uid,
      email: normalizedEmail,
      name: name.trim(),
      role,
      status: 'invited',
      invitedBy: request.auth.uid,
      invitedAt: FieldValue.serverTimestamp(),
      createdAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  await writeAuditLog(
    request.auth.uid,
    'team.invite',
    'teamMembers',
    userRecord.uid,
    `Invited ${normalizedEmail} as ${role}`
  );

  return { uid: userRecord.uid, email: normalizedEmail, role };
});

export const updateTeamMemberRole = onCall(async (request) => {
  const callerRole = assertAuthorizedCaller(request, ['owner', 'admin']);
  const { targetUid, role } = request.data || {};

  if (!targetUid || typeof targetUid !== 'string') {
    throw new HttpsError('invalid-argument', 'targetUid is required.');
  }
  if (targetUid === request.auth.uid) {
    throw new HttpsError('permission-denied', 'You cannot modify your own role.');
  }
  assertCanAssignRole(callerRole, role);

  const targetUser = await adminAuth.getUser(targetUid);
  const currentTargetRole = targetUser.customClaims?.role;
  if (currentTargetRole === 'owner' && callerRole !== 'owner') {
    throw new HttpsError('permission-denied', 'Only an Owner can modify an Owner account.');
  }

  await adminAuth.setCustomUserClaims(targetUid, { role });
  await db.collection('teamMembers').doc(targetUid).update({
    role,
    updatedAt: FieldValue.serverTimestamp(),
  });

  await writeAuditLog(
    request.auth.uid,
    'team.role_update',
    'teamMembers',
    targetUid,
    `Updated role to ${role}`
  );

  return { uid: targetUid, role };
});

export const setTeamMemberStatus = onCall(async (request) => {
  const callerRole = assertAuthorizedCaller(request, ['owner', 'admin']);
  const { targetUid, status } = request.data || {};

  if (!targetUid || !['active', 'suspended'].includes(status)) {
    throw new HttpsError('invalid-argument', 'Valid targetUid and status are required.');
  }
  if (targetUid === request.auth.uid) {
    throw new HttpsError('permission-denied', 'You cannot suspend your own account.');
  }

  const targetUser = await adminAuth.getUser(targetUid);
  const targetRole = targetUser.customClaims?.role;
  if (targetRole === 'owner' && callerRole !== 'owner') {
    throw new HttpsError('permission-denied', 'Only an Owner can suspend an Owner account.');
  }
  if (callerRole === 'admin' && !ADMIN_ASSIGNABLE_ROLES.includes(targetRole)) {
    throw new HttpsError('permission-denied', 'Admins can only manage Editor, Sales, or Viewer accounts.');
  }

  await adminAuth.updateUser(targetUid, { disabled: status === 'suspended' });
  await db.collection('teamMembers').doc(targetUid).update({
    status,
    updatedAt: FieldValue.serverTimestamp(),
  });

  await writeAuditLog(
    request.auth.uid,
    'team.status_update',
    'teamMembers',
    targetUid,
    `Set account status to ${status}`
  );

  return { uid: targetUid, status };
});
