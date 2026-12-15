import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Download, Search } from 'lucide-react';
import Button from '@/components/common/Button';
import { EmptyState, ErrorState, LoadingSkeleton } from '@/components/common/StateFeedback';
import {
  generateInquiriesCsv,
  getStatusMeta,
  INQUIRY_PRIORITIES,
  INQUIRY_STATUSES,
} from '@/config/inquiries';
import { PERMISSIONS } from '@/config/roles';
import { useAuth } from '@/context/AuthContext';
import { useSiteContent } from '@/context/SiteContentContext';
import InquiryDetailPanel from '@/features/inquiries/InquiryDetailPanel';
import {
  computeInquiryStats,
  listAssignableTeamMembers,
  subscribeToInquiries,
} from '@/services/firebase/inquiryService';

const PAGE_SIZE = 10;

function getCreatedMs(inq) {
  if (!inq?.createdAt) return 0;
  if (typeof inq.createdAt.toMillis === 'function') return inq.createdAt.toMillis();
  if (typeof inq.createdAt === 'number') return inq.createdAt;
  return new Date(inq.createdAt).getTime() || 0;
}

export default function InquiriesPage() {
  const { can, isFirebaseConfigured } = useAuth();
  const { enabledServices } = useSiteContent();

  const [inquiries, setInquiries] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [error, setError] = useState(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [serviceFilter, setServiceFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('newest');
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState(null);

  const canRead = can(PERMISSIONS.INQUIRIES_READ);

  useEffect(() => {
    if (!isFirebaseConfigured || !canRead) {
      setLoading(false);
      return;
    }
    const unsub = subscribeToInquiries(
      (data) => {
        setInquiries(data);
        setLoading(false);
      },
      (err) => {
        setError(err?.message || 'Unable to load inquiries.');
        setLoading(false);
      }
    );
    listAssignableTeamMembers()
      .then(setTeamMembers)
      .catch(() => {});

    return () => unsub();
  }, [isFirebaseConfigured, canRead]);

  const stats = useMemo(() => computeInquiryStats(inquiries), [inquiries]);

  const filteredInquiries = useMemo(() => {
    const now = Date.now();
    const list = inquiries.filter((inq) => {
      const q = searchTerm.toLowerCase();
      const matchesSearch =
        !q ||
        inq.name?.toLowerCase().includes(q) ||
        inq.email?.toLowerCase().includes(q) ||
        inq.phone?.toLowerCase().includes(q) ||
        inq.message?.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'all' || inq.status === statusFilter;
      const matchesPriority = priorityFilter === 'all' || inq.priority === priorityFilter;
      const matchesService = serviceFilter === 'all' || inq.service === serviceFilter;

      let matchesDate = true;
      if (dateFilter !== 'all') {
        const ms = getCreatedMs(inq);
        const days = dateFilter === 'today' ? 1 : dateFilter === '7d' ? 7 : 30;
        matchesDate = now - ms <= days * 24 * 60 * 60 * 1000;
      }

      return matchesSearch && matchesStatus && matchesPriority && matchesService && matchesDate;
    });

    list.sort((a, b) =>
      sortOrder === 'newest' ? getCreatedMs(b) - getCreatedMs(a) : getCreatedMs(a) - getCreatedMs(b)
    );
    return list;
  }, [inquiries, searchTerm, statusFilter, priorityFilter, serviceFilter, dateFilter, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredInquiries.length / PAGE_SIZE));
  const paginated = filteredInquiries.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const selectedInquiry = inquiries.find((i) => i.id === selectedId) || null;

  const handleExportCsv = () => {
    if (!canRead) return;
    const csv = generateInquiriesCsv(filteredInquiries);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `wejag-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Inquiries', value: stats.total },
          { label: 'New', value: stats.newCount },
          { label: 'In Progress', value: stats.inProgressCount },
          { label: 'Completed', value: stats.completedCount },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5 space-y-1"
          >
            <p className="text-xs font-medium text-slate-400">{card.label}</p>
            <p className="text-2xl font-bold text-white">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Filters & Export */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" aria-hidden="true" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, email, phone..."
              aria-label="Search inquiries"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 pl-9 pr-3 py-2 text-sm text-white"
            />
          </div>
          {canRead && (
            <Button
              size="sm"
              variant="outline"
              onClick={handleExportCsv}
              disabled={filteredInquiries.length === 0}
            >
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 text-xs">
          <select
            value={statusFilter}
            aria-label="Filter by status"
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
          >
            <option value="all">All Statuses</option>
            {INQUIRY_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>

          <select
            value={priorityFilter}
            aria-label="Filter by priority"
            onChange={(e) => {
              setPriorityFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
          >
            <option value="all">All Priorities</option>
            {INQUIRY_PRIORITIES.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>

          <select
            value={serviceFilter}
            aria-label="Filter by service"
            onChange={(e) => {
              setServiceFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
          >
            <option value="all">All Services</option>
            {enabledServices.map((s) => (
              <option key={s.id} value={s.title}>
                {s.title}
              </option>
            ))}
          </select>

          <select
            value={dateFilter}
            aria-label="Filter by date"
            onChange={(e) => {
              setDateFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
          >
            <option value="all">All Dates</option>
            <option value="today">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
          </select>

          <select
            value={sortOrder}
            aria-label="Sort inquiries"
            onChange={(e) => setSortOrder(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </div>

      {/* Selected Inquiry Detail View */}
      {selectedInquiry && (
        <InquiryDetailPanel
          inquiry={selectedInquiry}
          teamMembers={teamMembers}
          onClose={() => setSelectedId(null)}
        />
      )}

      {/* List / Table */}
      {!isFirebaseConfigured ? (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-950/20 p-6 flex items-start gap-3 text-sm text-amber-200">
          <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-300">Firebase Not Configured</p>
            <p className="mt-1 text-xs text-amber-200/80">
              Configure <code>.env.local</code> and deploy Cloud Functions to receive and manage
              live customer inquiries.
            </p>
          </div>
        </div>
      ) : loading ? (
        <LoadingSkeleton rows={3} />
      ) : error ? (
        <ErrorState description={error} />
      ) : paginated.length === 0 ? (
        <EmptyState
          title="No inquiries found"
          description="Customer inquiries submitted through the contact form will appear here."
        />
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/50">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-800 bg-slate-900 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Service</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Priority</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {paginated.map((inq) => {
                  const meta = getStatusMeta(inq.status);
                  return (
                    <tr key={inq.id} className="hover:bg-slate-800/30">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-white">{inq.name}</p>
                        <p className="text-xs text-slate-400">{inq.email}</p>
                      </td>
                      <td className="px-5 py-3.5 text-slate-300">{inq.service}</td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 capitalize text-slate-300">
                        {inq.priority || 'normal'}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Button size="sm" variant="ghost" onClick={() => setSelectedId(inq.id)}>
                          View
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Responsive Cards (no horizontal scroll) */}
          <div className="md:hidden space-y-3">
            {paginated.map((inq) => {
              const meta = getStatusMeta(inq.status);
              return (
                <div
                  key={inq.id}
                  className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-white">{inq.name}</p>
                      <p className="text-xs text-slate-400">{inq.email}</p>
                    </div>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">
                    Service: <span className="text-sky-400">{inq.service}</span> • Priority:{' '}
                    <span className="capitalize">{inq.priority || 'normal'}</span>
                  </p>
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full"
                    onClick={() => setSelectedId(inq.id)}
                  >
                    View Details
                  </Button>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between text-xs text-slate-400 pt-2">
              <span>
                Page {page} of {totalPages}
              </span>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
