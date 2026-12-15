import { ROLE_LABELS, ROLE_PERMISSIONS, ROLES } from '@/config/roles';

export function isValidRole(role) {
  return Object.values(ROLES).includes(role);
}

export function getRoleLabel(role) {
  return ROLE_LABELS[role] || 'Unknown';
}

export function getPermissionsForRole(role) {
  if (!isValidRole(role)) return [];
  return ROLE_PERMISSIONS[role] || [];
}

export function hasPermission(role, permission) {
  if (!permission) return true;
  const perms = getPermissionsForRole(role);
  return perms.includes(permission);
}

export function hasAnyPermission(role, permissions = []) {
  if (!permissions || permissions.length === 0) return true;
  return permissions.some((p) => hasPermission(role, p));
}

export function canAssignRole(actorRole, targetRole) {
  if (!isValidRole(actorRole) || !isValidRole(targetRole)) return false;
  if (actorRole === ROLES.OWNER) return true;
  if (actorRole === ROLES.ADMIN) {
    return [ROLES.EDITOR, ROLES.SALES, ROLES.VIEWER].includes(targetRole);
  }
  return false;
}

export function isReadOnlyRole(role) {
  return role === ROLES.VIEWER;
}
