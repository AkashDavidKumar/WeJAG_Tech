import { describe, it, expect, vi } from 'vitest';
import {
  escapeHtml,
  renderCustomerInquiryConfirmation,
  renderInquiryAssignment,
  renderInternalNewInquiry,
  renderSecurityPasswordNotice,
  renderTeamInvitation,
} from '../functions/src/emailTemplates.js';
import { sendEmailWithOutbox, validateSmtpConfig } from '../functions/src/emailOutbox.js';

function createMockDb(initialDocs = {}) {
  const store = { ...initialDocs };
  return {
    store,
    collection: () => ({
      doc: (id) => ({
        get: async () => ({
          exists: Boolean(store[id]),
          data: () => store[id],
        }),
        set: async (data) => {
          store[id] = { ...(store[id] || {}), ...data };
        },
        update: async (data) => {
          store[id] = { ...(store[id] || {}), ...data };
        },
      }),
    }),
  };
}

describe('Phase 6 Email Templates & Outbox Service', () => {
  it('escapes HTML in customer-supplied fields across templates', () => {
    expect(escapeHtml('<script>alert(1)</script>')).toBe('&lt;script&gt;alert(1)&lt;/script&gt;');

    const customer = renderCustomerInquiryConfirmation({
      customerName: '<img src=x onerror=alert(1)>',
      referenceId: 'ref-123',
      service: 'Web Development',
    });
    expect(customer.html).not.toContain('<img');
    expect(customer.html).toContain('&lt;img');
    expect(customer.text).toContain('ref-123');

    const internal = renderInternalNewInquiry({
      referenceId: 'ref-123',
      customerName: 'Test',
      customerEmail: 'test@example.com',
      service: 'Web',
    });
    expect(internal.html).toContain('Open Inquiries CRM');

    const assign = renderInquiryAssignment({
      assigneeEmail: 'sales@wejag.com',
      referenceId: 'ref-123',
      service: 'Mobile',
    });
    expect(assign.subject).toContain('ref-123');

    const invite = renderTeamInvitation({
      inviteeEmail: 'new@wejag.com',
      role: 'editor',
      invitedByEmail: 'owner@wejag.com',
    });
    expect(invite.html).toContain('editor');

    const sec = renderSecurityPasswordNotice({
      email: 'user@wejag.com',
      actionLabel: 'Role Updated',
    });
    expect(sec.text).toContain('Role Updated');
  });

  it('validates SMTP configuration and detects missing fields', () => {
    expect(validateSmtpConfig({ host: 'smtp.example.com' }).valid).toBe(false);
    expect(validateSmtpConfig({ host: 'smtp.example.com' }).missing).toContain('pass');
    expect(
      validateSmtpConfig({
        host: 'smtp.example.com',
        port: '587',
        user: 'u',
        pass: 'p',
        fromEmail: 'noreply@wejag.com',
      }).valid
    ).toBe(true);
  });

  it('sends email once and skips duplicate sends via idempotencyKey', async () => {
    const db = createMockDb();
    const sendMail = vi.fn(async () => ({ messageId: 'msg-1' }));
    const res1 = await sendEmailWithOutbox({
      db,
      serverTimestamp: () => 'TS',
      transporter: { sendMail },
      idempotencyKey: 'k1',
      from: 'noreply@wejag.com',
      to: 'c@example.com',
      subject: 'Hello',
      html: '<p>Hi</p>',
      text: 'Hi',
      eventType: 'test',
    });

    expect(res1.status).toBe('sent');
    expect(sendMail).toHaveBeenCalledTimes(1);

    const res2 = await sendEmailWithOutbox({
      db,
      serverTimestamp: () => 'TS',
      transporter: { sendMail },
      idempotencyKey: 'k1',
      from: 'noreply@wejag.com',
      to: 'c@example.com',
      subject: 'Hello',
      html: '<p>Hi</p>',
      text: 'Hi',
      eventType: 'test',
    });

    expect(res2.skipped).toBe(true);
    expect(res2.reason).toBe('already_sent');
    expect(sendMail).toHaveBeenCalledTimes(1);
  });

  it('records failed SMTP attempts and enforces retry limit', async () => {
    const db = createMockDb({
      k_fail: { status: 'failed', attempts: 3 },
    });
    const sendMail = vi.fn(async () => {
      throw new Error('SMTP connection refused');
    });

    const skipped = await sendEmailWithOutbox({
      db,
      serverTimestamp: () => 'TS',
      transporter: { sendMail },
      idempotencyKey: 'k_fail',
      from: 'noreply@wejag.com',
      to: 'c@example.com',
      subject: 'Retry',
      html: '<p>Hi</p>',
      text: 'Hi',
      eventType: 'test',
      maxRetries: 3,
    });

    expect(skipped.skipped).toBe(true);
    expect(skipped.reason).toBe('max_retries_exceeded');

    const failRes = await sendEmailWithOutbox({
      db,
      serverTimestamp: () => 'TS',
      transporter: { sendMail },
      idempotencyKey: 'k_new_fail',
      from: 'noreply@wejag.com',
      to: 'c@example.com',
      subject: 'Fail',
      html: '<p>Hi</p>',
      text: 'Hi',
      eventType: 'test',
    });

    expect(failRes.status).toBe('failed');
    expect(db.store.k_new_fail.lastError).toContain('SMTP connection refused');
  });
});
