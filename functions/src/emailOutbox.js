export function validateSmtpConfig(config = {}) {
  const required = ['host', 'port', 'user', 'pass', 'fromEmail'];
  const missing = required.filter((k) => !config[k] || String(config[k]).trim() === '');
  return { valid: missing.length === 0, missing };
}

export async function sendEmailWithOutbox({
  db,
  serverTimestamp,
  transporter,
  idempotencyKey,
  from,
  replyTo,
  to,
  subject,
  html,
  text,
  eventType,
  relatedId = null,
  maxRetries = 3,
}) {
  if (!idempotencyKey) {
    throw new Error('idempotencyKey is required for email delivery.');
  }

  const logRef = db.collection('emailLogs').doc(idempotencyKey);
  const existing = await logRef.get();
  const existingData = existing.exists ? existing.data() : null;

  if (existingData?.status === 'sent') {
    return { skipped: true, reason: 'already_sent', idempotencyKey };
  }

  const currentAttempts = existingData?.attempts || 0;
  if (existingData?.status === 'failed' && currentAttempts >= maxRetries) {
    return { skipped: true, reason: 'max_retries_exceeded', idempotencyKey };
  }

  await logRef.set(
    {
      idempotencyKey,
      eventType,
      relatedId,
      to,
      subject,
      status: 'pending',
      attempts: currentAttempts + 1,
      updatedAt: serverTimestamp(),
      createdAt: existingData?.createdAt || serverTimestamp(),
    },
    { merge: true }
  );

  try {
    const info = await transporter.sendMail({
      from,
      replyTo: replyTo || undefined,
      to,
      subject,
      html,
      text,
    });

    await logRef.update({
      status: 'sent',
      messageId: info?.messageId || null,
      lastError: null,
      sentAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return { skipped: false, status: 'sent', messageId: info?.messageId || null, idempotencyKey };
  } catch (err) {
    const safeError = String(err?.message || 'SMTP delivery failed').slice(0, 300);
    await logRef.update({
      status: 'failed',
      lastError: safeError,
      updatedAt: serverTimestamp(),
    });
    return { skipped: false, status: 'failed', error: safeError, idempotencyKey };
  }
}
