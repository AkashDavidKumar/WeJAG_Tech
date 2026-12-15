export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wrapHtmlLayout({ title, bodyHtml, footerNote }) {
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:24px;background-color:#020617;color:#f8fafc;font-family:Inter,Arial,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background-color:#0f172a;border:1px solid #1e293b;border-radius:12px;overflow:hidden;">
    <tr>
      <td style="padding:24px 28px;border-bottom:1px solid #1e293b;">
        <p style="margin:0;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#38bdf8;font-weight:700;">WeJAG Technologies</p>
        <h1 style="margin:8px 0 0;font-size:20px;color:#ffffff;">${escapeHtml(title)}</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:24px 28px;font-size:14px;line-height:1.6;color:#cbd5e1;">
        ${bodyHtml}
      </td>
    </tr>
    <tr>
      <td style="padding:16px 28px;background-color:#020617;border-top:1px solid #1e293b;font-size:12px;color:#64748b;">
        ${escapeHtml(footerNote || 'WeJAG Technologies • https://wejag.com')}
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function renderCustomerInquiryConfirmation({
  customerName,
  referenceId,
  service,
  contactEmail = 'contact@wejag.com',
}) {
  const safeName = escapeHtml(customerName);
  const safeRef = escapeHtml(referenceId);
  const safeService = escapeHtml(service);
  const safeContact = escapeHtml(contactEmail);

  const subject = `We received your inquiry (${referenceId}) — WeJAG Technologies`;
  const html = wrapHtmlLayout({
    title: 'Inquiry Confirmation',
    bodyHtml: `
      <p>Hi ${safeName},</p>
      <p>Thank you for contacting <strong>WeJAG Technologies</strong>. We have received your inquiry and logged it for review by our team.</p>
      <p style="background:#020617;border:1px solid #1e293b;border-radius:8px;padding:14px;">
        <strong>Reference ID:</strong> ${safeRef}<br/>
        <strong>Requested Service:</strong> ${safeService}
      </p>
      <p><strong>Next Steps:</strong> A member of our team will review your requirements and follow up with you using your preferred contact method.</p>
      <p>If you need to add any details, reply to this email or contact us at ${safeContact}.</p>
    `,
    footerNote: `WeJAG Technologies • ${contactEmail}`,
  });

  const text = [
    `Hi ${customerName},`,
    '',
    'Thank you for contacting WeJAG Technologies. We have received your inquiry.',
    `Reference ID: ${referenceId}`,
    `Requested Service: ${service}`,
    '',
    'Next Steps: A member of our team will review your requirements and follow up with you.',
    `Contact: ${contactEmail}`,
  ].join('\n');

  return { subject, html, text };
}

export function renderInternalNewInquiry({
  referenceId,
  customerName,
  customerEmail,
  service,
  priority = 'normal',
  adminUrl = 'https://wejag.com/admin/inquiries',
}) {
  const subject = `[New Inquiry] ${service} — ${customerName}`;
  const html = wrapHtmlLayout({
    title: 'New Customer Inquiry Received',
    bodyHtml: `
      <p>A new inquiry has been submitted via the website contact form.</p>
      <p style="background:#020617;border:1px solid #1e293b;border-radius:8px;padding:14px;">
        <strong>Reference:</strong> ${escapeHtml(referenceId)}<br/>
        <strong>Customer:</strong> ${escapeHtml(customerName)} (${escapeHtml(customerEmail)})<br/>
        <strong>Service:</strong> ${escapeHtml(service)}<br/>
        <strong>Priority:</strong> ${escapeHtml(priority)}
      </p>
      <p><a href="${escapeHtml(adminUrl)}" style="display:inline-block;padding:10px 18px;background:#0284c7;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;">Open Inquiries CRM</a></p>
    `,
  });

  const text = [
    'New Customer Inquiry Received',
    `Reference: ${referenceId}`,
    `Customer: ${customerName} (${customerEmail})`,
    `Service: ${service}`,
    `Priority: ${priority}`,
    `CRM Link: ${adminUrl}`,
  ].join('\n');

  return { subject, html, text };
}

export function renderInquiryAssignment({
  assigneeEmail,
  referenceId,
  service,
  priority = 'normal',
  adminUrl = 'https://wejag.com/admin/inquiries',
}) {
  const subject = `Inquiry Assigned (${referenceId}) — ${service}`;
  const html = wrapHtmlLayout({
    title: 'Inquiry Assigned to You',
    bodyHtml: `
      <p>Hello ${escapeHtml(assigneeEmail)},</p>
      <p>An inquiry has been assigned to you in the WeJAG CRM.</p>
      <p style="background:#020617;border:1px solid #1e293b;border-radius:8px;padding:14px;">
        <strong>Reference:</strong> ${escapeHtml(referenceId)}<br/>
        <strong>Service:</strong> ${escapeHtml(service)}<br/>
        <strong>Priority:</strong> ${escapeHtml(priority)}
      </p>
      <p><a href="${escapeHtml(adminUrl)}" style="display:inline-block;padding:10px 18px;background:#0284c7;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;">View Inquiry</a></p>
    `,
  });

  const text = [
    `Hello ${assigneeEmail},`,
    `Inquiry ${referenceId} (${service}, priority: ${priority}) has been assigned to you.`,
    `View in CRM: ${adminUrl}`,
  ].join('\n');

  return { subject, html, text };
}

export function renderTeamInvitation({
  inviteeEmail,
  role,
  invitedByEmail,
  loginUrl = 'https://wejag.com/admin/login',
}) {
  const subject = 'You have been invited to WeJAG Technologies Admin CMS';
  const html = wrapHtmlLayout({
    title: 'Team Invitation',
    bodyHtml: `
      <p>Hello ${escapeHtml(inviteeEmail)},</p>
      <p>${escapeHtml(invitedByEmail || 'An administrator')} has invited you to the WeJAG Technologies Admin CMS with the role <strong>${escapeHtml(role)}</strong>.</p>
      <p>Use the password reset flow on the login page if you need to set your initial password.</p>
      <p><a href="${escapeHtml(loginUrl)}" style="display:inline-block;padding:10px 18px;background:#0284c7;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;">Go to Admin Login</a></p>
    `,
  });

  const text = [
    `Hello ${inviteeEmail},`,
    `You have been invited to WeJAG Technologies Admin CMS as ${role}.`,
    `Sign in at: ${loginUrl}`,
  ].join('\n');

  return { subject, html, text };
}

export function renderSecurityPasswordNotice({ email, actionLabel, siteUrl = 'https://wejag.com' }) {
  const subject = `Security Notice: ${actionLabel} — WeJAG Technologies`;
  const html = wrapHtmlLayout({
    title: 'Account Security Notice',
    bodyHtml: `
      <p>Hello ${escapeHtml(email)},</p>
      <p>This is a confirmation for the following account security event: <strong>${escapeHtml(actionLabel)}</strong>.</p>
      <p>If you did not authorize this action, contact your WeJAG Owner or Admin immediately.</p>
    `,
    footerNote: `WeJAG Technologies • ${siteUrl}`,
  });

  const text = `Hello ${email},\nSecurity Notice: ${actionLabel}.\nIf you did not authorize this action, contact your WeJAG Owner or Admin.`;
  return { subject, html, text };
}
