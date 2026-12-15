import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, Copy, Edit3, Plus, Search, Trash2 } from 'lucide-react';
import Button from '@/components/common/Button';
import { EmptyState, ErrorState, LoadingSkeleton } from '@/components/common/StateFeedback';
import { PERMISSIONS } from '@/config/roles';
import { useAuth } from '@/context/AuthContext';
import { deletePage, duplicatePage, listPages, savePageDraft } from '@/services/firebase/cmsService';
import { isValidSlug } from '@/utils/cmsValidation';

export default function PagesManagerPage() {
  const { user, can, isFirebaseConfigured } = useAuth();
  const navigate = useNavigate();

  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const canWrite = can(PERMISSIONS.PAGES_WRITE);
  const canDelete = can(PERMISSIONS.PAGES_DELETE);

  const fetchPages = async () => {
    if (!isFirebaseConfigured) return;
    setLoading(true);
    setError(null);
    try {
      const data = await listPages();
      setPages(data);
    } catch (err) {
      setError(err?.message || 'Unable to load pages.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFirebaseConfigured]);

  const handleCreatePage = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!newTitle.trim()) {
      setFormError('Page title is required.');
      return;
    }
    const cleanSlug = newSlug.trim().replace(/^\/+/, '').toLowerCase();
    if (!cleanSlug || !isValidSlug(cleanSlug)) {
      setFormError('Enter a valid lowercase URL slug (e.g. landing-page).');
      return;
    }
    try {
      const id = await savePageDraft(
        {
          title: newTitle.trim(),
          slug: cleanSlug,
          status: 'draft',
          sections: [],
          seo: { title: newTitle.trim(), description: '' },
        },
        user?.uid
      );
      setShowCreate(false);
      setNewTitle('');
      setNewSlug('');
      navigate(`/admin/pages/${id}/edit`);
    } catch (err) {
      setFormError(err?.message || 'Failed to create page.');
    }
  };

  const handleDuplicate = async (page) => {
    try {
      await duplicatePage(page, user?.uid);
      await fetchPages();
    } catch (err) {
      setError(err?.message || 'Failed to duplicate page.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deletePage(deleteTarget.id);
      setDeleteTarget(null);
      await fetchPages();
    } catch (err) {
      setError(err?.message || 'Failed to delete page.');
    }
  };

  const filteredPages = pages.filter((p) => {
    const matchesSearch =
      p.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.slug?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[240px]">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" aria-hidden="true" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search pages..."
              aria-label="Search pages"
              className="w-full rounded-lg border border-slate-700 bg-slate-900 pl-9 pr-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by page status"
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-sky-400 focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        {canWrite && (
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" to="/admin/page-builder">
              Open Builder
            </Button>
            <Button
              size="sm"
              onClick={() => setShowCreate((p) => !p)}
              disabled={!isFirebaseConfigured}
            >
              <Plus className="h-4 w-4" />
              New Page
            </Button>
          </div>
        )}
      </div>

      {/* Create Page Modal/Panel */}
      {showCreate && canWrite && (
        <form
          onSubmit={handleCreatePage}
          className="rounded-2xl border border-sky-500/30 bg-slate-900/80 p-6 space-y-4"
        >
          <h2 className="text-base font-semibold text-white">Create New CMS Page</h2>
          {formError && <p className="text-xs text-rose-400">{formError}</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="new-page-title" className="block text-xs font-medium text-slate-300 mb-1">
                Page Title
              </label>
              <input
                id="new-page-title"
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Custom Landing Page"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label htmlFor="new-page-slug" className="block text-xs font-medium text-slate-300 mb-1">
                URL Slug
              </label>
              <input
                id="new-page-slug"
                type="text"
                value={newSlug}
                onChange={(e) => setNewSlug(e.target.value)}
                placeholder="e.g. custom-landing"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button type="submit" size="sm">
              Create &amp; Open Builder
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setShowCreate(false)}>
              Cancel
            </Button>
          </div>
        </form>
      )}

      {/* Content */}
      {!isFirebaseConfigured ? (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-950/20 p-6 flex items-start gap-3 text-sm text-amber-200">
          <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-300">Firebase Not Configured</p>
            <p className="mt-1 text-xs text-amber-200/80">
              Configure <code>.env.local</code> to manage persistent Firestore pages. You can still
              test the <Link to="/admin/page-builder" className="underline text-sky-300">Visual Page Builder</Link> in local mode.
            </p>
          </div>
        </div>
      ) : loading ? (
        <LoadingSkeleton rows={3} />
      ) : error ? (
        <ErrorState description={error} onRetry={fetchPages} />
      ) : filteredPages.length === 0 ? (
        <EmptyState
          title="No pages found"
          description="Create your first CMS page to manage it with the Visual Page Builder."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/50">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 bg-slate-900 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-5 py-3.5">Title</th>
                <th className="px-5 py-3.5">Slug</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredPages.map((page) => (
                <tr key={page.id} className="hover:bg-slate-800/30">
                  <td className="px-5 py-3.5 font-medium text-white">
                    {page.title}
                    {page.isHomepage && (
                      <span className="ml-2 rounded bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-400">
                        Homepage
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-slate-400">/{page.slug}</td>
                  <td className="px-5 py-3.5">
                    <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs capitalize text-slate-200">
                      {page.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      {canWrite && (
                        <>
                          <Link
                            to={`/admin/pages/${page.id}/edit`}
                            className="rounded-md p-1.5 text-slate-300 hover:bg-slate-800 hover:text-sky-400"
                            aria-label={`Edit ${page.title}`}
                          >
                            <Edit3 className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDuplicate(page)}
                            className="rounded-md p-1.5 text-slate-300 hover:bg-slate-800 hover:text-sky-400 cursor-pointer"
                            aria-label={`Duplicate ${page.title}`}
                          >
                            <Copy className="h-4 w-4" />
                          </button>
                        </>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(page)}
                          className="rounded-md p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 cursor-pointer"
                          aria-label={`Delete ${page.title}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">Delete Page?</h3>
            <p className="text-sm text-slate-300">
              Are you sure you want to permanently delete <strong>{deleteTarget.title}</strong>?
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
              <Button
                size="sm"
                className="bg-rose-600 hover:bg-rose-500 text-white"
                onClick={handleConfirmDelete}
              >
                Confirm Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
