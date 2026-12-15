import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  History,
  Monitor,
  Plus,
  RotateCcw,
  Save,
  Smartphone,
  Tablet,
  Trash2,
  Upload,
} from 'lucide-react';
import Button from '@/components/common/Button';
import { LoadingSkeleton } from '@/components/common/StateFeedback';
import { PERMISSIONS } from '@/config/roles';
import { useAuth } from '@/context/AuthContext';
import {
  BLOCK_CATEGORIES,
  BLOCK_REGISTRY,
  createBlock,
  validatePageSections,
} from '@/features/page-builder/blockRegistry';
import BlockRenderer from '@/features/page-builder/BlockRenderer';
import {
  getPageById,
  listPageVersions,
  publishPage,
  savePageDraft,
  updatePageStatus,
  uploadCmsMedia,
} from '@/services/firebase/cmsService';
import { cn } from '@/utils/cn';

const PREVIEW_WIDTHS = {
  desktop: 'w-full',
  tablet: 'max-w-3xl mx-auto',
  mobile: 'max-w-sm mx-auto',
};

export default function PageBuilderPage() {
  const { id } = useParams();
  const { user, can, isFirebaseConfigured } = useAuth();

  const canWrite = can(PERMISSIONS.PAGES_WRITE);
  const canPublish = can(PERMISSIONS.PAGES_PUBLISH);

  const [pageMeta, setPageMeta] = useState({
    id: id || null,
    title: 'Untitled Page',
    slug: 'untitled-page',
    status: 'draft',
    isHomepage: false,
    seo: { title: '', description: '' },
  });
  const [sections, setSections] = useState(() => [createBlock('hero', 0)]);
  const [selectedId, setSelectedId] = useState(null);
  const [componentSearch, setComponentSearch] = useState('');
  const [previewMode, setPreviewMode] = useState('desktop'); // desktop | tablet | mobile
  const [isLivePreview, setIsLivePreview] = useState(false);
  const [rightTab, setRightTab] = useState('section'); // section | page
  const [loading, setLoading] = useState(Boolean(id && isFirebaseConfigured));
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [versionsOpen, setVersionsOpen] = useState(false);
  const [versions, setVersions] = useState([]);
  const [draggedBlockType, setDraggedBlockType] = useState(null);
  const [draggedIndex, setDraggedIndex] = useState(null);

  useEffect(() => {
    if (!id || !isFirebaseConfigured) return;
    let active = true;
    async function load() {
      try {
        const doc = await getPageById(id);
        if (active && doc) {
          setPageMeta({
            id: doc.id,
            title: doc.title || 'Untitled Page',
            slug: doc.slug || '',
            status: doc.status || 'draft',
            isHomepage: Boolean(doc.isHomepage),
            seo: doc.seo || { title: '', description: '' },
          });
          setSections(validatePageSections(doc.sections || []));
        }
      } catch (err) {
        if (active) setErrorMsg(err?.message || 'Unable to load page.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id, isFirebaseConfigured]);

  useEffect(() => {
    if (!dirty) return;
    const handler = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  const selectedBlock = sections.find((b) => b.id === selectedId) || null;

  const updateSections = (updater) => {
    setSections((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      return next.map((b, idx) => ({ ...b, order: idx }));
    });
    setDirty(true);
  };

  const handleAddBlock = (type) => {
    if (!canWrite) return;
    const block = createBlock(type, sections.length);
    updateSections((prev) => [...prev, block]);
    setSelectedId(block.id);
    setRightTab('section');
  };

  const handleMoveBlock = (index, direction) => {
    if (!canWrite) return;
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= sections.length) return;
    updateSections((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(targetIndex, 0, moved);
      return copy;
    });
  };

  const handleDuplicateBlock = (index) => {
    if (!canWrite) return;
    const source = sections[index];
    const clone = createBlock(source.type, index + 1);
    clone.content = structuredClone(source.content);
    clone.styles = { ...source.styles };
    clone.responsive = { ...source.responsive };
    clone.visible = source.visible;
    updateSections((prev) => {
      const copy = [...prev];
      copy.splice(index + 1, 0, clone);
      return copy;
    });
    setSelectedId(clone.id);
  };

  const handleRemoveBlock = (blockId) => {
    if (!canWrite) return;
    updateSections((prev) => prev.filter((b) => b.id !== blockId));
    if (selectedId === blockId) setSelectedId(null);
  };

  const handleToggleVisibility = (blockId) => {
    if (!canWrite) return;
    updateSections((prev) =>
      prev.map((b) => (b.id === blockId ? { ...b, visible: !b.visible } : b))
    );
  };

  const handleUpdateSelectedContent = (key, value) => {
    if (!selectedBlock || !canWrite) return;
    updateSections((prev) =>
      prev.map((b) =>
        b.id === selectedBlock.id ? { ...b, content: { ...b.content, [key]: value } } : b
      )
    );
  };

  const handleUpdateSelectedStyle = (key, value) => {
    if (!selectedBlock || !canWrite) return;
    updateSections((prev) =>
      prev.map((b) =>
        b.id === selectedBlock.id ? { ...b, styles: { ...b.styles, [key]: value } } : b
      )
    );
  };

  const handleUpdateSelectedResponsive = (key, value) => {
    if (!selectedBlock || !canWrite) return;
    updateSections((prev) =>
      prev.map((b) =>
        b.id === selectedBlock.id
          ? { ...b, responsive: { ...b.responsive, [key]: value } }
          : b
      )
    );
  };

  const handleCanvasDrop = (dropIndex = sections.length) => {
    if (!canWrite) return;
    if (draggedBlockType) {
      const block = createBlock(draggedBlockType, dropIndex);
      updateSections((prev) => {
        const copy = [...prev];
        copy.splice(dropIndex, 0, block);
        return copy;
      });
      setSelectedId(block.id);
      setDraggedBlockType(null);
    } else if (draggedIndex !== null && draggedIndex !== dropIndex) {
      updateSections((prev) => {
        const copy = [...prev];
        const [moved] = copy.splice(draggedIndex, 1);
        copy.splice(dropIndex, 0, moved);
        return copy;
      });
      setDraggedIndex(null);
    }
  };

  const handleSaveDraft = async () => {
    if (!canWrite || !isFirebaseConfigured) return;
    setSaving(true);
    setErrorMsg('');
    setStatusMsg('');
    try {
      const savedId = await savePageDraft({ ...pageMeta, sections }, user?.uid);
      setPageMeta((p) => ({ ...p, id: savedId, status: 'draft' }));
      setDirty(false);
      setStatusMsg('Draft saved to Firestore.');
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to save draft.');
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!canPublish || !isFirebaseConfigured) return;
    setSaving(true);
    setErrorMsg('');
    setStatusMsg('');
    try {
      const targetId =
        pageMeta.id || (await savePageDraft({ ...pageMeta, sections }, user?.uid));
      const version = await publishPage(targetId, { ...pageMeta, sections }, user?.uid);
      setPageMeta((p) => ({ ...p, id: targetId, status: 'published' }));
      setDirty(false);
      setStatusMsg(`Published (Version ${version}).`);
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to publish page.');
    } finally {
      setSaving(false);
    }
  };

  const handleUnpublish = async () => {
    if (!canPublish || !pageMeta.id || !isFirebaseConfigured) return;
    setSaving(true);
    try {
      await updatePageStatus(pageMeta.id, 'draft', user?.uid);
      setPageMeta((p) => ({ ...p, status: 'draft' }));
      setStatusMsg('Page unpublished and reverted to draft.');
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to unpublish.');
    } finally {
      setSaving(false);
    }
  };

  const handleOpenVersions = async () => {
    setVersionsOpen(true);
    if (!pageMeta.id || !isFirebaseConfigured) return;
    try {
      const list = await listPageVersions(pageMeta.id);
      setVersions(list);
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to load version history.');
    }
  };

  const handleRestoreVersion = (version) => {
    if (!canWrite || !version?.snapshot) return;
    setSections(validatePageSections(version.snapshot.sections || []));
    setPageMeta((p) => ({
      ...p,
      title: version.snapshot.title || p.title,
      seo: version.snapshot.seo || p.seo,
    }));
    setDirty(true);
    setVersionsOpen(false);
    setStatusMsg(`Restored Version ${version.versionNumber} into editor (save or publish to apply).`);
  };

  const handleUploadImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !isFirebaseConfigured || !selectedBlock) return;
    try {
      const uploaded = await uploadCmsMedia(file, selectedBlock.content?.title || 'CMS image', user?.uid);
      const existing = selectedBlock.content?.images || [];
      handleUpdateSelectedContent('images', [
        ...existing,
        { url: uploaded.downloadUrl, alt: uploaded.altText || file.name, caption: '' },
      ]);
      setStatusMsg('Image uploaded to Firebase Storage.');
    } catch (err) {
      setErrorMsg(err?.message || 'Upload failed.');
    }
  };

  if (loading) {
    return <LoadingSkeleton rows={4} />;
  }

  const allBlocks = Object.values(BLOCK_REGISTRY).filter((b) =>
    b.label.toLowerCase().includes(componentSearch.toLowerCase())
  );

  return (
    <div className="space-y-4">
      {/* Top Action Bar */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-white">{pageMeta.title}</span>
          <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-xs capitalize text-slate-300">
            {pageMeta.status}
          </span>
          {dirty && (
            <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-medium text-amber-300">
              Unsaved changes
            </span>
          )}
        </div>

        {/* Preview Modes */}
        <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 p-1">
          {[
            { id: 'desktop', icon: Monitor, label: 'Desktop preview' },
            { id: 'tablet', icon: Tablet, label: 'Tablet preview' },
            { id: 'mobile', icon: Smartphone, label: 'Mobile preview' },
          ].map((m) => {
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setPreviewMode(m.id)}
                aria-label={m.label}
                className={cn(
                  'rounded-md p-1.5 cursor-pointer',
                  previewMode === m.id
                    ? 'bg-sky-500/20 text-sky-400'
                    : 'text-slate-400 hover:text-white'
                )}
              >
                <Icon className="h-4 w-4" />
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setIsLivePreview((p) => !p)}
            className={cn(
              'ml-1 rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer',
              isLivePreview ? 'bg-sky-500 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
            )}
          >
            {isLivePreview ? 'Edit Mode' : 'Live Preview'}
          </button>
        </div>

        {/* Save / Publish / History */}
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="ghost" onClick={handleOpenVersions}>
            <History className="h-4 w-4" />
            Versions
          </Button>
          {canWrite && (
            <Button
              size="sm"
              variant="secondary"
              onClick={handleSaveDraft}
              disabled={saving || !isFirebaseConfigured}
            >
              <Save className="h-4 w-4" />
              Save Draft
            </Button>
          )}
          {canPublish && pageMeta.status === 'published' && (
            <Button
              size="sm"
              variant="outline"
              onClick={handleUnpublish}
              disabled={saving || !isFirebaseConfigured}
            >
              Unpublish
            </Button>
          )}
          {canPublish && (
            <Button
              size="sm"
              onClick={handlePublish}
              disabled={saving || !isFirebaseConfigured}
            >
              Publish
            </Button>
          )}
        </div>
      </div>

      {statusMsg && (
        <p role="status" className="text-xs text-emerald-400 bg-emerald-950/30 border border-emerald-500/30 rounded-lg px-3 py-2">
          {statusMsg}
        </p>
      )}
      {errorMsg && (
        <p role="alert" className="text-xs text-rose-400 bg-rose-950/30 border border-rose-500/30 rounded-lg px-3 py-2">
          {errorMsg}
        </p>
      )}

      {/* 3-Panel Builder Workspace */}
      <div className="grid gap-4 lg:grid-cols-12 items-start">
        {/* Left Panel: Component Library */}
        {!isLivePreview && (
          <aside className="lg:col-span-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Component Library
            </h2>
            <input
              type="search"
              value={componentSearch}
              onChange={(e) => setComponentSearch(e.target.value)}
              placeholder="Search blocks..."
              aria-label="Search components"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white"
            />
            <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-1">
              {BLOCK_CATEGORIES.map((cat) => {
                const items = allBlocks.filter((b) => b.category === cat);
                if (items.length === 0) return null;
                return (
                  <div key={cat} className="space-y-1.5">
                    <p className="text-[11px] font-semibold text-slate-500 uppercase">{cat}</p>
                    {items.map((block) => (
                      <div
                        key={block.type}
                        draggable={canWrite}
                        onDragStart={() => setDraggedBlockType(block.type)}
                        className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/80 px-3 py-2 text-xs hover:border-sky-500/40"
                      >
                        <span className="font-medium text-slate-200">{block.label}</span>
                        <button
                          type="button"
                          onClick={() => handleAddBlock(block.type)}
                          disabled={!canWrite}
                          aria-label={`Add ${block.label}`}
                          className="rounded p-1 text-sky-400 hover:bg-sky-500/15 disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </aside>
        )}

        {/* Center Panel: Canvas */}
        <section
          aria-label="Page builder canvas"
          onDragOver={(e) => e.preventDefault()}
          onDrop={() => handleCanvasDrop(sections.length)}
          className={cn(
            'rounded-2xl border border-slate-800 bg-slate-950 p-4 min-h-[65vh]',
            isLivePreview ? 'lg:col-span-12' : 'lg:col-span-6'
          )}
        >
          <div className={cn('transition-all duration-200', PREVIEW_WIDTHS[previewMode])}>
            {sections.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-700 p-12 text-center text-sm text-slate-400">
                Canvas is empty. Drag a component here or click + in the Component Library.
              </div>
            ) : isLivePreview ? (
              <div className="rounded-xl border border-slate-800 overflow-hidden bg-slate-950">
                {sections.map((block) => (
                  <BlockRenderer key={block.id} block={block} isPreview />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {sections.map((block, index) => (
                  <div
                    key={block.id}
                    draggable={canWrite}
                    onDragStart={() => setDraggedIndex(index)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.stopPropagation();
                      handleCanvasDrop(index);
                    }}
                    onClick={() => {
                      setSelectedId(block.id);
                      setRightTab('section');
                    }}
                    className={cn(
                      'rounded-xl border p-3 cursor-pointer transition-colors',
                      selectedId === block.id
                        ? 'border-sky-500 bg-slate-900/90'
                        : 'border-slate-800 bg-slate-900/40 hover:border-slate-700'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800/80 mb-2">
                      <span className="text-xs font-semibold text-white">
                        {BLOCK_REGISTRY[block.type]?.label || block.type}
                        {!block.visible && (
                          <span className="ml-2 text-[10px] text-amber-400">(Hidden)</span>
                        )}
                      </span>
                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => handleMoveBlock(index, -1)}
                          disabled={index === 0 || !canWrite}
                          aria-label="Move section up"
                          className="p-1 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveBlock(index, 1)}
                          disabled={index === sections.length - 1 || !canWrite}
                          aria-label="Move section down"
                          className="p-1 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleVisibility(block.id)}
                          aria-label="Toggle section visibility"
                          className="p-1 text-slate-400 hover:text-white cursor-pointer"
                        >
                          {block.visible ? (
                            <Eye className="h-3.5 w-3.5" />
                          ) : (
                            <EyeOff className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicateBlock(index)}
                          aria-label="Duplicate section"
                          className="p-1 text-slate-400 hover:text-sky-400 cursor-pointer"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveBlock(block.id)}
                          aria-label="Remove section"
                          className="p-1 text-slate-400 hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="pointer-events-none max-h-40 overflow-hidden rounded-lg bg-slate-950/80">
                      <BlockRenderer block={block} isPreview />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Right Panel: Properties Editor */}
        {!isLivePreview && (
          <aside className="lg:col-span-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 space-y-4">
            <div className="flex gap-2 border-b border-slate-800 pb-2">
              <button
                type="button"
                onClick={() => setRightTab('section')}
                className={cn(
                  'px-3 py-1 rounded-md text-xs font-medium cursor-pointer',
                  rightTab === 'section'
                    ? 'bg-sky-500/20 text-sky-400'
                    : 'text-slate-400 hover:text-white'
                )}
              >
                Section
              </button>
              <button
                type="button"
                onClick={() => setRightTab('page')}
                className={cn(
                  'px-3 py-1 rounded-md text-xs font-medium cursor-pointer',
                  rightTab === 'page'
                    ? 'bg-sky-500/20 text-sky-400'
                    : 'text-slate-400 hover:text-white'
                )}
              >
                Page &amp; SEO
              </button>
            </div>

            {rightTab === 'page' ? (
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Page Title</label>
                  <input
                    type="text"
                    value={pageMeta.title}
                    onChange={(e) => {
                      setPageMeta((p) => ({ ...p, title: e.target.value }));
                      setDirty(true);
                    }}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">URL Slug</label>
                  <input
                    type="text"
                    value={pageMeta.slug}
                    onChange={(e) => {
                      setPageMeta((p) => ({ ...p, slug: e.target.value }));
                      setDirty(true);
                    }}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">SEO Title</label>
                  <input
                    type="text"
                    value={pageMeta.seo?.title || ''}
                    onChange={(e) => {
                      setPageMeta((p) => ({
                        ...p,
                        seo: { ...p.seo, title: e.target.value },
                      }));
                      setDirty(true);
                    }}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">SEO Description</label>
                  <textarea
                    rows={3}
                    value={pageMeta.seo?.description || ''}
                    onChange={(e) => {
                      setPageMeta((p) => ({
                        ...p,
                        seo: { ...p.seo, description: e.target.value },
                      }));
                      setDirty(true);
                    }}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                  />
                </div>
              </div>
            ) : !selectedBlock ? (
              <p className="text-xs text-slate-400">
                Select a section on the canvas to edit its content, styling, and responsive options.
              </p>
            ) : (
              <div className="space-y-4 text-xs max-h-[60vh] overflow-y-auto pr-1">
                <p className="font-semibold text-sky-400">
                  {BLOCK_REGISTRY[selectedBlock.type]?.label}
                </p>

                {/* Dynamic scalar content fields */}
                {Object.entries(selectedBlock.content || {}).map(([key, val]) => {
                  if (typeof val !== 'string') return null;
                  const isLong = key === 'body' || key === 'html' || key === 'description' || key === 'subheadline';
                  return (
                    <div key={key}>
                      <label className="block text-slate-400 mb-1 capitalize">{key}</label>
                      {isLong ? (
                        <textarea
                          rows={3}
                          value={val}
                          onChange={(e) => handleUpdateSelectedContent(key, e.target.value)}
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                        />
                      ) : (
                        <input
                          type="text"
                          value={val}
                          onChange={(e) => handleUpdateSelectedContent(key, e.target.value)}
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                        />
                      )}
                    </div>
                  );
                })}

                {selectedBlock.type === 'image_gallery' && (
                  <div className="space-y-2 pt-2 border-t border-slate-800">
                    <label className="block text-slate-300 font-medium">
                      Upload Image (Firebase Storage)
                    </label>
                    <label className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-300 hover:border-sky-400 cursor-pointer">
                      <Upload className="h-3.5 w-3.5" />
                      <span>Select Image (≤5MB)</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/svg+xml"
                        onChange={handleUploadImage}
                        disabled={!isFirebaseConfigured}
                        className="sr-only"
                      />
                    </label>
                  </div>
                )}

                {/* Styles */}
                <div className="pt-3 border-t border-slate-800 space-y-3">
                  <p className="font-semibold text-slate-300">Styling &amp; Layout</p>
                  <div>
                    <label className="block text-slate-400 mb-1">Text Align</label>
                    <select
                      value={selectedBlock.styles?.textAlign || 'left'}
                      onChange={(e) => handleUpdateSelectedStyle('textAlign', e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                    >
                      <option value="left">Left</option>
                      <option value="center">Center</option>
                      <option value="right">Right</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Vertical Padding</label>
                    <select
                      value={selectedBlock.styles?.paddingY || 'md'}
                      onChange={(e) => handleUpdateSelectedStyle('paddingY', e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                    >
                      <option value="sm">Small</option>
                      <option value="md">Medium</option>
                      <option value="lg">Large</option>
                    </select>
                  </div>
                </div>

                {/* Responsive */}
                <div className="pt-3 border-t border-slate-800 space-y-2">
                  <p className="font-semibold text-slate-300">Responsive Visibility</p>
                  <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(selectedBlock.responsive?.hideOnMobile)}
                      onChange={(e) =>
                        handleUpdateSelectedResponsive('hideOnMobile', e.target.checked)
                      }
                    />
                    Hide on Mobile
                  </label>
                  <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(selectedBlock.responsive?.hideOnDesktop)}
                      onChange={(e) =>
                        handleUpdateSelectedResponsive('hideOnDesktop', e.target.checked)
                      }
                    />
                    Hide on Desktop
                  </label>
                </div>
              </div>
            )}
          </aside>
        )}
      </div>

      {/* Version History Modal */}
      {versionsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Page Version History</h3>
              <Button size="sm" variant="ghost" onClick={() => setVersionsOpen(false)}>
                Close
              </Button>
            </div>
            {versions.length === 0 ? (
              <p className="text-sm text-slate-400">
                No published snapshots yet. Snapshots are created automatically each time a page
                is published.
              </p>
            ) : (
              <ul className="space-y-2 max-h-72 overflow-y-auto">
                {versions.map((v) => (
                  <li
                    key={v.id}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-white">Version {v.versionNumber}</p>
                      <p className="text-slate-400">{v.snapshot?.title}</p>
                    </div>
                    {canPublish && (
                      <Button size="sm" variant="outline" onClick={() => handleRestoreVersion(v)}>
                        <RotateCcw className="h-3.5 w-3.5" />
                        Restore
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
