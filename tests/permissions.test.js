import { describe, it, expect } from 'vitest';
import { PERMISSIONS, ROLES } from '../src/config/roles.js';
import {
  canAssignRole,
  getRoleLabel,
  hasAnyPermission,
  hasPermission,
  isReadOnlyRole,
  isValidRole,
} from '../src/utils/permissions.js';

describe('RBAC Permissions Matrix', () => {
  it('validates known roles and rejects unknown roles', () => {
    expect(isValidRole(ROLES.OWNER)).toBe(true);
    expect(isValidRole(ROLES.VIEWER)).toBe(true);
    expect(isValidRole('superadmin')).toBe(false);
    expect(isValidRole(null)).toBe(false);
    expect(getRoleLabel(ROLES.OWNER)).toBe('Owner');
  });

  it('grants Owner full permissions including security management', () => {
    expect(hasPermission(ROLES.OWNER, PERMISSIONS.SECURITY_MANAGE)).toBe(true);
    expect(hasPermission(ROLES.OWNER, PERMISSIONS.TEAM_MANAGE_ROLES)).toBe(true);
    expect(hasPermission(ROLES.OWNER, PERMISSIONS.PAGES_PUBLISH)).toBe(true);
  });

  it('restricts Admin from critical security management and Owner assignment', () => {
    expect(hasPermission(ROLES.ADMIN, PERMISSIONS.SECURITY_MANAGE)).toBe(false);
    expect(hasPermission(ROLES.ADMIN, PERMISSIONS.PAGES_PUBLISH)).toBe(true);
    expect(canAssignRole(ROLES.ADMIN, ROLES.EDITOR)).toBe(true);
    expect(canAssignRole(ROLES.ADMIN, ROLES.OWNER)).toBe(false);
    expect(canAssignRole(ROLES.ADMIN, ROLES.ADMIN)).toBe(false);
    expect(canAssignRole(ROLES.OWNER, ROLES.ADMIN)).toBe(true);
  });

  it('restricts Editor from publishing, team management, and theme editing', () => {
    expect(hasPermission(ROLES.EDITOR, PERMISSIONS.PAGES_WRITE)).toBe(true);
    expect(hasPermission(ROLES.EDITOR, PERMISSIONS.PAGES_PUBLISH)).toBe(false);
    expect(hasPermission(ROLES.EDITOR, PERMISSIONS.TEAM_READ)).toBe(false);
    expect(hasPermission(ROLES.EDITOR, PERMISSIONS.THEME_WRITE)).toBe(false);
  });

  it('restricts Sales to inquiries and dashboard only', () => {
    expect(hasPermission(ROLES.SALES, PERMISSIONS.INQUIRIES_READ)).toBe(true);
    expect(hasPermission(ROLES.SALES, PERMISSIONS.INQUIRIES_WRITE)).toBe(true);
    expect(hasPermission(ROLES.SALES, PERMISSIONS.PAGES_WRITE)).toBe(false);
    expect(hasPermission(ROLES.SALES, PERMISSIONS.THEME_READ)).toBe(false);
  });

  it('enforces Viewer read-only restrictions', () => {
    expect(isReadOnlyRole(ROLES.VIEWER)).toBe(true);
    expect(hasPermission(ROLES.VIEWER, PERMISSIONS.DASHBOARD_VIEW)).toBe(true);
    expect(hasPermission(ROLES.VIEWER, PERMISSIONS.INQUIRIES_READ)).toBe(true);
    expect(
      hasAnyPermission(ROLES.VIEWER, [
        PERMISSIONS.PAGES_WRITE,
        PERMISSIONS.INQUIRIES_WRITE,
        PERMISSIONS.TEAM_INVITE,
        PERMISSIONS.THEME_WRITE,
      ])
    ).toBe(false);
  });
});
