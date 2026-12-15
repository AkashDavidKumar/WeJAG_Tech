import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';
import { defineSecret } from 'firebase-functions/params';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import {
  createSmtpTransporter,
  sendEmailWithOutbox,
  validateSmtpConfig,
} from './emailService.js';
import {
  renderCustomerInquiryConfirmation,
  renderInquiryAssignment,
  renderInternalNewInquiry,
  renderTeamInvitation,
} from './emailTemplates.js';

initializeApp();

const adminAuth = getAuth();
const db = getFirestore();
const messaging = getMessaging();

const SMTP_HOST = defineSecret('SMTP_HOST');
const SMTP_PORT = defineSecret('SMTP_PORT');
const SMTP_USER = defineSecret('SMTP_USER');
const SMTP_PASS = defineSecret('SMTP_PASS');
const SMTP_FROM_EMAIL = defineSecret('SMTP_FROM_EMAIL');
const SMTP_FROM_NAME = defineSecret('SMTP_FROM_NAME');
const SMTP_REPLY_TO = defineSecret('SMTP_REPLY_TO');

const EMAIL_SECRETS = [
  SMTP_HOST,
  SMTP_PORT,
  SMTP_USER,
  SMTP_PASS,
  SMTP_FROM_EMAIL,
  SMTP_FROM_NAME,
  SMTP_REPLY_TO,
];

const ALLOWED_ROLES = ['owner', 'admin', 'editor', 'sales', 'viewer'];
const ADMIN_ASSIGNABLE_ROLES = ['editor', 'sales', 'viewer'];

function getSmtpRuntimeConfig() {
  return {
    host: SMTP_HOST.value(),
    port: SMTP_PORT.value() || '587',
    user: SMTP_USER.value(),
    pass: SMTP_PASS.value(),
    fromEmail: SMTP_FROM_EMAIL.value(),
    fromName: SMTP_FROM_NAME.value() || 'WeJAG Technologies',
    replyTo: SMTP_REPLY_TO.value() || SMTP_FROM_EMAIL.value(),
  };
}

async function tryDispatchEmail({ idempotencyKey, to, subject, html, text, eventType, relatedId }) {
  const cfg = getSmtpRuntimeConfig();
  const check = validateSmtpConfig(cfg);
  if (!check.valid) {
    await db.collection('emailLogs').doc(idempotencyKey).set(
      {
        idempotencyKey,
        eventType,
        relatedId: relatedId || null,
        to,
        subject,
        status: 'failed',
        attempts: 0,
        lastError: `SMTP secrets not configured: ${check.missing.join(', ')}`,
        updatedAt: FieldValue.serverTimestamp(),
        createdAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
    return { skipped: true, reason: 'smtp_not_configured' };
  }

  const transporter = createSmtpTransporter(cfg);
  const from = `"${cfg.fromName}" <${cfg.fromEmail}>`;
  return sendEmailWithOutbox({
    db,
    serverTimestamp: FieldValue.serverTimestamp,
    transporter,
    idempotencyKey,
    from,
    replyTo: cfg.replyTo,
    to,
    subject,
    html,
    text,
    eventType,
    relatedId,
  });
}

async function sendFcmPushToUids({ uids = [], title, body, url = '/admin/notifications', alertKey }) {
  if (!uids.length) return { sent: 0, removedInvalid: 0 };

  const eligibleUids = [];
  for (const uid of uids) {
    const prefSnap = await db.collection('notificationPreferences').doc(uid).get();
    const pref = prefSnap.exists ? prefSnap.data() : {};
    if (pref.pushEnabled === false) continue;
    if (alertKey && pref[alertKey] === false) continue;
    eligibleUids.push(uid);
  }

  if (!eligibleUids.length) return { sent: 0, removedInvalid: 0 };

  const tokenDocs = [];
  for (const uid of eligibleUids) {
    const snap = await db.collection('fcmTokens').where('uid', '==', uid).get();
    snap.docs.forEach((d) => tokenDocs.push({ id: d.id, token: d.data().token }));
  }

  const tokens = tokenDocs.map((t) => t.token).filter(Boolean);
  if (!tokens.length) return { sent: 0, removedInvalid: 0 };

  const response = await messaging.sendEachForMulticast({
    tokens,
    notification: { title, body },
    data: { url },
  });

  let removedInvalid = 0;
  const invalidCodes = [
    'messaging/registration-token-not-registered',
    'messaging/invalid-registration-token',
  ];

  for (let i = 0; i < response.responses.length; i++) {
    const res = response.responses[i];
    if (!res.success && invalidCodes.includes(res.error?.code)) {
      await db.collection('fcmTokens').doc(tokenDocs[i].id).delete();
      removedInvalid++;
    }
  }

  return { sent: response.successCount, removedInvalid };
}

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

export const inviteTeamMember = onCall({ secrets: EMAIL_SECRETS }, async (request) => {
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

  try {
    const tpl = renderTeamInvitation({
      inviteeEmail: normalizedEmail,
      role,
      invitedByEmail: request.auth.token?.email || 'Admin',
    });
    await tryDispatchEmail({
      idempotencyKey: `team_invite_${userRecord.uid}`,
      to: normalizedEmail,
      ...tpl,
      eventType: 'team_invitation',
      relatedId: userRecord.uid,
    });
  } catch {
    // Email failure does not roll back invitation
  }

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

export const submitInquiry = onCall({ secrets: EMAIL_SECRETS }, async (request) => {
  const data = request.data || {};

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

  // Decoupled email & FCM dispatch (failures never lose the inquiry)
  try {
    const settingsSnap = await db.collection('siteSettings').doc('global').get();
    const settingsData = settingsSnap.exists ? settingsSnap.data() : {};
    const companyEmail =
      settingsData?.notifications?.companyInquiryEmail || settingsData?.company?.email;

    const customerTpl = renderCustomerInquiryConfirmation({
      customerName: name,
      referenceId: inquiryRef.id,
      service,
      contactEmail: companyEmail || 'contact@wejag.com',
    });
    await tryDispatchEmail({
      idempotencyKey: `customer_confirm_${inquiryRef.id}`,
      to: email,
      ...customerTpl,
      eventType: 'customer_inquiry_confirmation',
      relatedId: inquiryRef.id,
    });

    if (companyEmail) {
      const internalTpl = renderInternalNewInquiry({
        referenceId: inquiryRef.id,
        customerName: name,
        customerEmail: email,
        service,
        priority: 'normal',
      });
      await tryDispatchEmail({
        idempotencyKey: `internal_alert_${inquiryRef.id}`,
        to: companyEmail,
        ...internalTpl,
        eventType: 'internal_new_inquiry',
        relatedId: inquiryRef.id,
      });
    }
  } catch {
    // Logged safely in emailLogs; inquiry remains saved
  }

  try {
    await sendFcmPushToUids({
      uids: recipientUids,
      title: `New Inquiry: ${service}`,
      body: `${name} submitted a new inquiry.`,
      url: '/admin/inquiries',
      alertKey: 'newInquiryAlerts',
    });
  } catch {
    // FCM failures do not fail inquiry creation
  }

  return { id: inquiryRef.id, status: 'new' };
});

export const notifyInquiryAssigned = onCall({ secrets: EMAIL_SECRETS }, async (request) => {
  assertAuthorizedCaller(request, ['owner', 'admin', 'sales']);
  const { inquiryId, assigneeUid } = request.data || {};
  if (!inquiryId || !assigneeUid) {
    throw new HttpsError('invalid-argument', 'inquiryId and assigneeUid are required.');
  }

  const [inqSnap, memberSnap] = await Promise.all([
    db.collection('inquiries').doc(inquiryId).get(),
    db.collection('teamMembers').doc(assigneeUid).get(),
  ]);

  if (!inqSnap.exists || !memberSnap.exists) {
    throw new HttpsError('not-found', 'Inquiry or team member not found.');
  }

  const inq = inqSnap.data();
  const member = memberSnap.data();

  await db.collection('notifications').add({
    type: 'inquiry_assigned',
    title: `Inquiry Assigned: ${inq.service}`,
    message: `${inq.name}'s inquiry was assigned to you.`,
    recipientUids: [assigneeUid],
    relatedInquiryId: inquiryId,
    readBy: [],
    createdAt: FieldValue.serverTimestamp(),
  });

  if (member.email) {
    const tpl = renderInquiryAssignment({
      assigneeEmail: member.email,
      referenceId: inquiryId,
      service: inq.service,
      priority: inq.priority || 'normal',
    });
    await tryDispatchEmail({
      idempotencyKey: `assign_${inquiryId}_${assigneeUid}`,
      to: member.email,
      ...tpl,
      eventType: 'inquiry_assigned',
      relatedId: inquiryId,
    });
  }

  await sendFcmPushToUids({
    uids: [assigneeUid],
    title: `Inquiry Assigned: ${inq.service}`,
    body: `${inq.name}'s inquiry was assigned to you.`,
    url: '/admin/inquiries',
    alertKey: 'assignmentAlerts',
  });

  await writeAuditLog(
    request.auth.uid,
    'inquiry.assign',
    'inquiries',
    inquiryId,
    `Assigned inquiry to ${member.email || assigneeUid}`
  );

  return { notified: true };
});
