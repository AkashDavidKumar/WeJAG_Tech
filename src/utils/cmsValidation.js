const HEX_COLOR_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export function isValidHexColor(value) {
  return typeof value === 'string' && HEX_COLOR_RE.test(value.trim());
}

export function isSafeUrl(url) {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  if (trimmed.startsWith('#')) return true;
  try {
    const parsed = new URL(trimmed);
    return ['http:', 'https:', 'mailto:', 'tel:'].includes(parsed.protocol);
  } catch {
    return false;
  }
}

export function isValidSlug(slug) {
  return typeof slug === 'string' && /^\/?[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(slug.trim());
}

export function validateThemeConfig(theme) {
  const errors = [];
  if (!theme || typeof theme !== 'object') {
    return { valid: false, errors: ['Theme configuration must be an object.'] };
  }

  const colorEntries = Object.entries(theme.colors || {});
  for (const [key, val] of colorEntries) {
    if (!isValidHexColor(val)) {
      errors.push(`Invalid hex color for "${key}": ${val}`);
    }
  }

  if (theme.mode && !['dark', 'light'].includes(theme.mode)) {
    errors.push('Theme mode must be "dark" or "light".');
  }

  return { valid: errors.length === 0, errors };
}

export function validateNavigationItems(items) {
  if (!Array.isArray(items)) {
    return { valid: false, errors: ['Navigation items must be an array.'] };
  }
  const errors = [];
  for (const item of items) {
    if (!item.label || typeof item.label !== 'string' || !item.label.trim()) {
      errors.push('Every navigation item must have a non-empty label.');
    }
    if (!isSafeUrl(item.path)) {
      errors.push(`Unsafe or invalid URL for "${item.label || 'item'}": ${item.path}`);
    }
  }
  return { valid: errors.length === 0, errors };
}

const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

export function validateMediaFile(file) {
  if (!file) return { valid: false, error: 'No file selected.' };
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type)) {
    return { valid: false, error: 'Unsupported file type. Use JPEG, PNG, WebP, or SVG.' };
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return { valid: false, error: 'File exceeds 5 MB maximum size.' };
  }
  return { valid: true, error: null };
}
