export const INQUIRY_STATUSES = [
  { value: 'new', label: 'New', badgeClass: 'bg-sky-500/15 text-sky-400 border-sky-500/30' },
  {
    value: 'contacted',
    label: 'Contacted',
    badgeClass: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30',
  },
  {
    value: 'in_progress',
    label: 'In Progress',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  },
  {
    value: 'waiting_for_customer',
    label: 'Waiting for Customer',
    badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
  },
  {
    value: 'completed',
    label: 'Completed',
    badgeClass: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  },
  {
    value: 'rejected',
    label: 'Rejected',
    badgeClass: 'bg-slate-700/60 text-slate-300 border-slate-600',
  },
  { value: 'spam', label: 'Spam', badgeClass: 'bg-rose-500/15 text-rose-400 border-rose-500/30' },
];

export const INQUIRY_PRIORITIES = [
  { value: 'low', label: 'Low' },
  { value: 'normal', label: 'Normal' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

export const PREFERRED_CONTACT_METHODS = [
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone' },
  { value: 'either', label: 'Either Email or Phone' },
];

export function getStatusMeta(status) {
  return (
    INQUIRY_STATUSES.find((s) => s.value === status) || {
      value: status,
      label: status || 'Unknown',
      badgeClass: 'bg-slate-800 text-slate-300 border-slate-700',
    }
  );
}

/**
 * Neutralizes spreadsheet formula injection (=, +, -, @, tab, CR) before CSV quoting.
 */
export function escapeCsvCell(value) {
  const raw = value === null || value === undefined ? '' : String(value);
  const needsFormulaGuard = /^[=+\-@\t\r]/.test(raw);
  const safe = needsFormulaGuard ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function generateInquiriesCsv(inquiries = []) {
  const headers = [
    'ID',
    'Name',
    'Email',
    'Phone',
    'Service',
    'Budget',
    'Preferred Contact',
    'Status',
    'Priority',
    'Assigned To',
    'Message',
  ];

  const rows = inquiries.map((inq) =>
    [
      inq.id,
      inq.name,
      inq.email,
      inq.phone,
      inq.service,
      inq.budget || '',
      inq.preferredContact || 'either',
      inq.status,
      inq.priority,
      inq.assignedToEmail || inq.assignedTo || '',
      inq.message,
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  return [headers.map(escapeCsvCell).join(','), ...rows].join('\n');
}
