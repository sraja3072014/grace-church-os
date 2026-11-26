// src/utils/accessControl.js
import { ROLE_KEYS, resolveRoleKey, ALLOWED_CONSOLE_ROLES, canAccessSettingsSubTab } from '../config/navigationConfig';

export const DEFAULT_PERMISSIONS = {
  [ROLE_KEYS.SUPER_ADMIN]: {
    dashboard: true,
    members: true,
    attendance: true,
    visitors: true,
    ministries: true,
    prayer: true,
    events: true,
    livestream: true,
    finance: true,
    broadcast: true,
    reports: true,
    settings: true,
    // Sensitive sub-features
    payroll: true,
    agm_audit: true,
    access_control: true,
    users_staff: true,
    bank_acc: true,
    vault_drive: true,
    confidential_prayer: true
  },
  [ROLE_KEYS.PASTOR]: {
    dashboard: true,
    members: true,
    attendance: true,
    visitors: true,
    ministries: true,
    prayer: true,
    events: true,
    livestream: true,
    finance: true, // pastoral view-only / summary
    broadcast: true,
    reports: true,
    settings: true, // church profile & pastoral setup
    payroll: false,
    agm_audit: false,
    access_control: false,
    users_staff: false,
    bank_acc: false,
    vault_drive: false,
    confidential_prayer: true
  },
  [ROLE_KEYS.ADMIN_STAFF]: {
    dashboard: true,
    members: true,
    attendance: true,
    visitors: true,
    ministries: true,
    prayer: false, // blocked from confidential pastoral prayers
    events: true,
    livestream: false,
    finance: false, // blocked from financial ledgers
    broadcast: true,
    reports: true,
    settings: false,
    payroll: false,
    agm_audit: false,
    access_control: false,
    users_staff: false,
    bank_acc: false,
    vault_drive: false,
    confidential_prayer: false
  },
  [ROLE_KEYS.FINANCE_OFFICER]: {
    dashboard: true,
    members: false,
    attendance: false,
    visitors: false,
    ministries: false,
    prayer: false,
    events: false,
    livestream: false,
    finance: true, // tithes, expenses, 80G receipts, sponsorships
    broadcast: false,
    reports: true, // financial audit and tax reports
    settings: true, // treasury sub-tabs only
    payroll: false, // payroll reserved for Super Admin
    agm_audit: true,
    access_control: false,
    users_staff: false,
    bank_acc: true,
    vault_drive: false,
    confidential_prayer: false
  }
};

/**
 * Validates whether a user role has permission to access a top-level module or sensitive capability.
 * Returns false unconditionally for MEMBER, LEADER, or any unauthorized non-console roles.
 */
export function checkModulePermission(userRole, moduleKey) {
  if (!userRole) return false;
  const roleKey = resolveRoleKey(userRole);
  if (!roleKey || !ALLOWED_CONSOLE_ROLES.includes(roleKey)) {
    return false;
  }

  // Super Admin has full unrestricted access
  if (roleKey === ROLE_KEYS.SUPER_ADMIN) return true;

  // Check saved custom role permissions matrix if any
  try {
    const savedMatrix = localStorage.getItem('graceos_role_permissions');
    if (savedMatrix) {
      const parsed = JSON.parse(savedMatrix);
      if (parsed[roleKey] && typeof parsed[roleKey][moduleKey] === 'boolean') {
        return parsed[roleKey][moduleKey];
      }
    }
  } catch {
    // fallback to DEFAULT_PERMISSIONS
  }

  return DEFAULT_PERMISSIONS[roleKey]?.[moduleKey] ?? false;
}

export const canAccessModule = checkModulePermission;
export { canAccessSettingsSubTab };
