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

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9+\-()\s]{7,20}$/;

export const submitInquiry = onCall(async (request) => {
  const data = request.data || {};

  // Honeypot spam check: bots that fill hidden "website" field are rejected
  if (data.website && String(data.website).trim() !== '') {
    throw new HttpsError('invalid-argument', 'Submission rejected.');
  }

  const name = String(data.fullName || data.name || '').trim();
  const email = String(data.email || '').trim().toLowerCase();
  const phone = String(data.phone || '').trim();
  const service = String(data.service || '').trim();
  const budget = String(data.budget || '').trim().slice(0, 80);
  const preferredContact = ['email', 'phone', 'either'].includes(data.preferredContact)
    ? data.preferredContact
    : 'either';
  const message = String(data.message || '').trim();
  const consent = data.consent === true;

  if (name.length < 2 || name.length > 100) {
    throw new HttpsError('invalid-argument', 'Full name must be between 2 and 100 characters.');
  }
  if (!EMAIL_RE.test(email) || email.length > 150) {
    throw new HttpsError('invalid-argument', 'A valid email address is required.');
  }
  if (!PHONE_RE.test(phone)) {
    throw new HttpsError('invalid-argument', 'A valid phone number is required.');
  }
  if (service.length < 2 || service.length > 120) {
    throw new HttpsError('invalid-argument', 'Please select a valid service.');
  }
  if (message.length < 10 || message.length > 3000) {
    throw new HttpsError('invalid-argument', 'Project details must be between 10 and 3000 characters.');
  }
  if (!consent) {
    throw new HttpsError('invalid-argument', 'Privacy policy consent is required.');
  }

  const nowMs = Date.now();
  const windowMs = 15 * 60 * 1000;
  const duplicateWindowMs = 5 * 60 * 1000;
  const rateKey = email.replace(/[^a-z0-9]/g, '_').slice(0, 80);
  const rateRef = db.collection('inquiryRateLimits').doc(rateKey);
  const fingerprint = `${email}|${service}|${message.slice(0, 120)}`;

  await db.runTransaction(async (tx) => {
    const rateSnap = await tx.get(rateRef);
    const rateData = rateSnap.exists ? rateSnap.data() : null;
    const recentTimestamps = (rateData?.timestamps || []).filter((ts) => nowMs - ts < windowMs);

    if (recentTimestamps.length >= 5) {
      throw new HttpsError(
        'resource-exhausted',
        'Too many inquiry submissions. Please wait a few minutes before trying again.'
      );
    }

    if (
      rateData?.lastFingerprint === fingerprint &&
      rateData?.lastSubmittedAt &&
      nowMs - rateData.lastSubmittedAt < duplicateWindowMs
    ) {
      throw new HttpsError(
        'already-exists',
        'A similar inquiry was already received recently. Our team will follow up shortly.'
      );
    }

    tx.set(rateRef, {
      timestamps: [...recentTimestamps, nowMs],
      lastFingerprint: fingerprint,
      lastSubmittedAt: nowMs,
      updatedAt: FieldValue.serverTimestamp(),
    });
  });

  const inquiryRef = await db.collection('inquiries').add({
    name,
    email,
    phone,
    service,
    budget,
    preferredContact,
    message,
    status: 'new',
    priority: 'normal',
    assignedTo: null,
    assignedToEmail: null,
    source: 'website_contact_form',
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });

  await inquiryRef.collection('activity').add({
    action: 'created',
    summary: 'Inquiry submitted via website contact form',
    actorUid: null,
    actorEmail: email,
    createdAt: FieldValue.serverTimestamp(),
  });

  // In-app notification for Owner, Admin, and Sales team members
  const teamSnap = await db
    .collection('teamMembers')
    .where('role', 'in', ['owner', 'admin', 'sales'])
    .get();
  const recipientUids = teamSnap.docs
    .filter((d) => d.data().status !== 'suspended')
    .map((d) => d.id);

  if (recipientUids.length > 0) {
    await db.collection('notifications').add({
      type: 'new_inquiry',
      title: `New Inquiry: ${service}`,
      message: `${name} (${email}) submitted an inquiry.`,
      recipientUids,
      relatedInquiryId: inquiryRef.id,
      readBy: [],
      createdAt: FieldValue.serverTimestamp(),
    });
  }

  return { id: inquiryRef.id, status: 'new' };
});
