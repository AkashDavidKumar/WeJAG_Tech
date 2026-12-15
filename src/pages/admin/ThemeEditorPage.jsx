import { useState } from 'react';
import { Palette, RotateCcw, Save } from 'lucide-react';
import Button from '@/components/common/Button';
import { PERMISSIONS } from '@/config/roles';
import { DEFAULT_THEME, THEME_PRESETS } from '@/config/theme';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { saveThemeSettings } from '@/services/firebase/cmsService';
import { validateThemeConfig } from '@/utils/cmsValidation';

export default function ThemeEditorPage() {
  const { user, can, isFirebaseConfigured } = useAuth();
  const { theme, setTheme, resetTheme } = useTheme();

  const [draftTheme, setDraftTheme] = useState(theme);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const canWrite = can(PERMISSIONS.THEME_WRITE);

  const updateColor = (key, value) => {
    const next = {
      ...draftTheme,
      colors: { ...draftTheme.colors, [key]: value },
    };
    setDraftTheme(next);
    setTheme(next);
  };

  const updateTypography = (key, value) => {
    const next = {
      ...draftTheme,
      typography: { ...draftTheme.typography, [key]: value },
    };
    setDraftTheme(next);
    setTheme(next);
  };

  const updateLayout = (key, value) => {
    const next = {
      ...draftTheme,
      layout: { ...draftTheme.layout, [key]: value },
    };
    setDraftTheme(next);
    setTheme(next);
  };

  const handleApplyPreset = (presetName) => {
    const preset = THEME_PRESETS[presetName];
    if (!preset) return;
    setDraftTheme(preset);
    setTheme(preset);
    setStatusMsg(`Applied "${presetName}" preset (save to persist).`);
  };

  const handleReset = () => {
    setDraftTheme(DEFAULT_THEME);
    resetTheme();
    setStatusMsg('Reset theme to default.');
  };

  const handleSave = async () => {
    setErrorMsg('');
    setStatusMsg('');
    const check = validateThemeConfig(draftTheme);
    if (!check.valid) {
      setErrorMsg(check.errors.join(' '));
      return;
    }
    setTheme(draftTheme);
    if (!isFirebaseConfigured) {
      setStatusMsg('Theme applied locally. Configure Firebase .env.local to persist to Firestore.');
      return;
    }
    setSaving(true);
    try {
      await saveThemeSettings(draftTheme, user?.uid);
      setStatusMsg('Theme saved to Firestore siteSettings/global.');
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to save theme.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-400 mr-2 flex items-center gap-1.5">
            <Palette className="h-4 w-4 text-sky-400" /> Presets:
          </span>
          {Object.keys(THEME_PRESETS).map((name) => (
            <Button
              key={name}
              size="sm"
              variant="outline"
              onClick={() => handleApplyPreset(name)}
              disabled={!canWrite}
            >
              {name}
            </Button>
          ))}
        </div>
        {canWrite && (
          <div className="flex items-center gap-2">
            <Button size="sm" variant="ghost" onClick={handleReset}>
              <RotateCcw className="h-4 w-4" />
              Reset
            </Button>
            <Button size="sm" onClick={handleSave} disabled={saving}>
              <Save className="h-4 w-4" />
              Save Theme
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

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Colors */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5 space-y-4">
          <h2 className="text-sm font-semibold text-white">Colors</h2>
          <div className="grid grid-cols-2 gap-3 text-xs">
            {Object.entries(draftTheme.colors).map(([key, val]) => (
              <div key={key} className="space-y-1">
                <label htmlFor={`color-${key}`} className="block text-slate-400 capitalize">
                  {key}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id={`color-${key}`}
                    type="color"
                    value={val}
                    disabled={!canWrite}
                    onChange={(e) => updateColor(key, e.target.value)}
                    className="h-8 w-8 rounded border border-slate-700 bg-transparent cursor-pointer"
                  />
                  <input
                    type="text"
                    value={val}
                    disabled={!canWrite}
                    onChange={(e) => updateColor(key, e.target.value)}
                    className="w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 text-slate-200"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Typography & Layout */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5 space-y-4 text-xs">
          <h2 className="text-sm font-semibold text-white">Typography &amp; Layout</h2>
          <div className="space-y-3">
            <div>
              <label className="block text-slate-400 mb-1">Heading Font</label>
              <select
                value={draftTheme.typography.headingFont}
                disabled={!canWrite}
                onChange={(e) => updateTypography('headingFont', e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
              >
                <option value="Inter, system-ui, sans-serif">Inter / System Sans</option>
                <option value="Space Grotesk, system-ui, sans-serif">Space Grotesk</option>
                <option value="Poppins, system-ui, sans-serif">Poppins</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Body Font</label>
              <select
                value={draftTheme.typography.bodyFont}
                disabled={!canWrite}
                onChange={(e) => updateTypography('bodyFont', e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
              >
                <option value="Inter, system-ui, sans-serif">Inter / System Sans</option>
                <option value="Roboto, system-ui, sans-serif">Roboto</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 mb-1">Border Radius</label>
                <input
                  type="text"
                  value={draftTheme.layout.borderRadius}
                  disabled={!canWrite}
                  onChange={(e) => updateLayout('borderRadius', e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Container Width</label>
                <input
                  type="text"
                  value={draftTheme.layout.containerWidth}
                  disabled={!canWrite}
                  onChange={(e) => updateLayout('containerWidth', e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Live Preview */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5 space-y-4">
          <h2 className="text-sm font-semibold text-white">Live Theme Preview</h2>
          <div
            className="rounded-xl p-6 space-y-4 border"
            style={{
              backgroundColor: draftTheme.colors.background,
              borderColor: draftTheme.colors.border,
              color: draftTheme.colors.text,
              borderRadius: draftTheme.layout.borderRadius,
            }}
          >
            <span
              className="inline-block text-xs font-semibold uppercase tracking-wider"
              style={{ color: draftTheme.colors.primary }}
            >
              WeJAG Preview
            </span>
            <h3
              className="text-xl font-bold"
              style={{ fontFamily: draftTheme.typography.headingFont }}
            >
              Futuristic Digital Engineering
            </h3>
            <p className="text-xs leading-relaxed" style={{ color: draftTheme.colors.muted }}>
              Theme tokens propagate across the public website via CSS custom properties.
            </p>
            <button
              type="button"
              className="px-4 py-2 text-xs font-semibold text-white"
              style={{
                backgroundColor: draftTheme.colors.button,
                borderRadius: draftTheme.layout.buttonRadius,
              }}
            >
              Primary Button
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
