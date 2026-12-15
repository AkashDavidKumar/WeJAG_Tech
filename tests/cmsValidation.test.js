import { describe, it, expect } from 'vitest';
import {
  BLOCK_REGISTRY,
  createBlock,
  isSupportedBlockType,
  validatePageSections,
} from '../src/features/page-builder/blockRegistry.js';
import {
  isSafeUrl,
  isValidHexColor,
  validateMediaFile,
  validateNavigationItems,
  validateThemeConfig,
} from '../src/utils/cmsValidation.js';
import { DEFAULT_THEME } from '../src/config/theme.js';

describe('CMS Block Registry & Validation', () => {
  it('supports all 14 planned block types and rejects unknown types', () => {
    expect(Object.keys(BLOCK_REGISTRY)).toHaveLength(14);
    expect(isSupportedBlockType('hero')).toBe(true);
    expect(isSupportedBlockType('rich_text')).toBe(true);
    expect(isSupportedBlockType('malicious_script')).toBe(false);
    expect(() => createBlock('unknown_widget')).toThrow();
  });

  it('normalizes valid sections and strips unsupported section types', () => {
    const hero = createBlock('hero', 1);
    const spacer = createBlock('spacer', 0);
    const result = validatePageSections([
      hero,
      { id: 'bad', type: 'arbitrary_html', order: 2 },
      spacer,
    ]);
    expect(result).toHaveLength(2);
    expect(result[0].type).toBe('spacer');
    expect(result[1].type).toBe('hero');
  });

  it('validates safe URLs and blocks javascript/data URIs', () => {
    expect(isSafeUrl('/services')).toBe(true);
    expect(isSafeUrl('https://wejag.com')).toBe(true);
    expect(isSafeUrl('mailto:contact@wejag.com')).toBe(true);
    expect(isSafeUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isSafeUrl('//evil.example.com')).toBe(false);
  });

  it('validates theme hex colors and rejects invalid values', () => {
    expect(isValidHexColor('#38bdf8')).toBe(true);
    expect(isValidHexColor('red')).toBe(false);
    expect(validateThemeConfig(DEFAULT_THEME).valid).toBe(true);
    expect(
      validateThemeConfig({
        ...DEFAULT_THEME,
        colors: { ...DEFAULT_THEME.colors, primary: 'not-a-color' },
      }).valid
    ).toBe(false);
  });

  it('validates navigation items and rejects unsafe destinations', () => {
    expect(
      validateNavigationItems([{ label: 'Home', path: '/', visible: true }]).valid
    ).toBe(true);
    expect(
      validateNavigationItems([{ label: 'Bad', path: 'javascript:void(0)', visible: true }]).valid
    ).toBe(false);
  });

  it('validates media file MIME type and 5MB size limit', () => {
    expect(validateMediaFile({ type: 'image/png', size: 1024 }).valid).toBe(true);
    expect(validateMediaFile({ type: 'text/html', size: 1024 }).valid).toBe(false);
    expect(validateMediaFile({ type: 'image/jpeg', size: 6 * 1024 * 1024 }).valid).toBe(false);
  });
});
