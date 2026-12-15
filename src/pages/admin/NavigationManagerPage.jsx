import { useState } from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Save, Trash2 } from 'lucide-react';
import Button from '@/components/common/Button';
import { PERMISSIONS } from '@/config/roles';
import { useAuth } from '@/context/AuthContext';
import { useSiteContent } from '@/context/SiteContentContext';
import { saveNavigationSettings } from '@/services/firebase/cmsService';
import { validateNavigationItems } from '@/utils/cmsValidation';
import { cn } from '@/utils/cn';

export default function NavigationManagerPage() {
  const { user, can, isFirebaseConfigured } = useAuth();
  const { siteSettings, setSiteSettings } = useSiteContent();

  const [activeTab, setActiveTab] = useState('header'); // 'header' | 'footer'
  const [headerLinks, setHeaderLinks] = useState(siteSettings.navigation.headerLinks);
  const [footerLinks, setFooterLinks] = useState(siteSettings.navigation.footerLinks);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const canWrite = can(PERMISSIONS.NAVIGATION_WRITE);
  const items = activeTab === 'header' ? headerLinks : footerLinks;
  const setItems = activeTab === 'header' ? setHeaderLinks : setFooterLinks;

  const handleAdd = () => {
    if (!canWrite) return;
    setItems((prev) => [
      ...prev,
      {
        id: `nav-${Date.now().toString().slice(-5)}`,
        label: 'New Link',
        path: '/about',
        visible: true,
      },
    ]);
  };

  const handleUpdate = (index, key, value) => {
    if (!canWrite) return;
    setItems((prev) => prev.map((item, idx) => (idx === index ? { ...item, [key]: value } : item)));
  };

  const handleMove = (index, dir) => {
    if (!canWrite) return;
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    setItems((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  };

  const handleRemove = (index) => {
    if (!canWrite) return;
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSave = async () => {
    setErrorMsg('');
    setStatusMsg('');
    const hCheck = validateNavigationItems(headerLinks);
    const fCheck = validateNavigationItems(footerLinks);
    if (!hCheck.valid || !fCheck.valid) {
      setErrorMsg([...hCheck.errors, ...fCheck.errors].join(' '));
      return;
    }

    const nextNav = { headerLinks, footerLinks };
    setSiteSettings((prev) => ({ ...prev, navigation: nextNav }));

    if (!isFirebaseConfigured) {
      setStatusMsg('Navigation updated locally. Configure Firebase .env.local to persist.');
      return;
    }

    setSaving(true);
    try {
      await saveNavigationSettings(nextNav, user?.uid);
      setStatusMsg('Navigation saved to Firestore siteSettings/global.');
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to save navigation.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-2">
          {['header', 'footer'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={cn(
                'rounded-lg px-4 py-2 text-sm font-medium capitalize cursor-pointer',
                activeTab === tab
                  ? 'bg-sky-500 text-slate-950'
                  : 'bg-slate-900 text-slate-300 border border-slate-800'
              )}
            >
              {tab} Links
            </button>
          ))}
        </div>

        {canWrite && (
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={handleAdd}>
              <Plus className="h-4 w-4" />
              Add Link
            </Button>
            <Button size="sm" onClick={handleSave} disabled={saving}>
              <Save className="h-4 w-4" />
              Save Navigation
            </Button>
          </div>
        )}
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

      <div className="space-y-3">
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 flex flex-wrap items-center gap-3"
          >
            <input
              type="text"
              value={item.label}
              disabled={!canWrite}
              aria-label="Link label"
              onChange={(e) => handleUpdate(idx, 'label', e.target.value)}
              className="flex-1 min-w-[140px] rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
            <input
              type="text"
              value={item.path}
              disabled={!canWrite}
              aria-label="Link URL"
              onChange={(e) => handleUpdate(idx, 'path', e.target.value)}
              className="flex-1 min-w-[160px] rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-300"
            />
            {canWrite && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleMove(idx, -1)}
                  disabled={idx === 0}
                  aria-label="Move link up"
                  className="p-2 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(idx, 1)}
                  disabled={idx === items.length - 1}
                  aria-label="Move link down"
                  className="p-2 text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleUpdate(idx, 'visible', !item.visible)}
                  aria-label="Toggle link visibility"
                  className="p-2 text-slate-400 hover:text-white cursor-pointer"
                >
                  {item.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => handleRemove(idx)}
                  aria-label="Remove link"
                  className="p-2 text-slate-400 hover:text-rose-400 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
