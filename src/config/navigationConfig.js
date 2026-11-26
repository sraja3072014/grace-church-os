export const ROLE_KEYS = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  PASTOR: 'PASTOR',
  ADMIN_STAFF: 'ADMIN_STAFF',
  FINANCE_OFFICER: 'FINANCE_OFFICER'
};

export const ALLOWED_CONSOLE_ROLES = [
  ROLE_KEYS.SUPER_ADMIN,
  ROLE_KEYS.PASTOR,
  ROLE_KEYS.ADMIN_STAFF,
  ROLE_KEYS.FINANCE_OFFICER
];

export const ROLE_LABELS = {
  [ROLE_KEYS.SUPER_ADMIN]: 'Super Admin',
  [ROLE_KEYS.PASTOR]: 'Pastor',
  [ROLE_KEYS.ADMIN_STAFF]: 'Admin Staff',
  [ROLE_KEYS.FINANCE_OFFICER]: 'Finance Officer'
};

const ALL_CONSOLE_ROLES = ALLOWED_CONSOLE_ROLES;

export const NAVIGATION_MODULES = [
  { id: 'dashboard', label: 'Dashboard', permittedRoles: ALL_CONSOLE_ROLES },
  { id: 'members', label: 'Members', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.PASTOR, ROLE_KEYS.ADMIN_STAFF], requiresModulePermission: true },
  { id: 'attendance', label: 'Attendance', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.PASTOR, ROLE_KEYS.ADMIN_STAFF], requiresModulePermission: true },
  { id: 'visitors', label: 'Visitors', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.PASTOR, ROLE_KEYS.ADMIN_STAFF], requiresModulePermission: true },
  { id: 'ministries', label: 'Ministries', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.PASTOR, ROLE_KEYS.ADMIN_STAFF], requiresModulePermission: true },
  { id: 'prayer', label: 'Prayer', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.PASTOR], requiresModulePermission: true },
  { id: 'events', label: 'Events', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.PASTOR, ROLE_KEYS.ADMIN_STAFF], requiresModulePermission: true },
  { id: 'livestream', label: 'Live Stream', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.PASTOR], requiresModulePermission: true },
  {
    id: 'finance',
    label: 'Finance',
    permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.PASTOR, ROLE_KEYS.FINANCE_OFFICER],
    requiresModulePermission: true
  },
  { id: 'broadcast', label: 'Broadcast', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.PASTOR, ROLE_KEYS.ADMIN_STAFF], requiresModulePermission: true },
  { id: 'reports', label: 'Reports', permittedRoles: ALL_CONSOLE_ROLES, requiresModulePermission: true },
  { id: 'settings', label: 'Settings', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.PASTOR, ROLE_KEYS.FINANCE_OFFICER] }
];

export const FINANCE_SUB_TABS = [
  { id: 'donations', label: 'Income & Tithes', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.PASTOR, ROLE_KEYS.FINANCE_OFFICER] },
  { id: 'expenses', label: 'Expense Vouchers', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.FINANCE_OFFICER] },
  { id: 'receipts_80g', label: '80G Generator', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.FINANCE_OFFICER] },
  { id: 'sponsorships', label: 'Fellowship & Sponsorships', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.PASTOR, ROLE_KEYS.FINANCE_OFFICER] },
  { id: 'equipment', label: 'Equipment', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.FINANCE_OFFICER] },
  { id: 'analytics', label: 'Audit & Analytics', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.PASTOR, ROLE_KEYS.FINANCE_OFFICER] },
  { id: 'payroll', label: 'Staff Payroll', permittedRoles: [ROLE_KEYS.SUPER_ADMIN] },
  { id: 'agm_audit', label: 'AGM Annual Audit', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.FINANCE_OFFICER] }
];

export const SETTINGS_SUB_TABS = [
  { id: 'main_church', label: 'Main Church Profile', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.PASTOR] },
  { id: 'branches', label: 'Branch Campuses', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.PASTOR] },
  { id: 'properties', label: 'Land, Lease & Trust Vault', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.PASTOR] },
  { id: 'campus_hq', label: 'Multi-Campus Network HQ', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.PASTOR] },
  { id: 'users_staff', label: 'Staff Credentials', permittedRoles: [ROLE_KEYS.SUPER_ADMIN] },
  { id: 'ministry_talents', label: 'Ministry & Talents', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.PASTOR] },
  { id: 'registration_cfg', label: 'Member Registration Intake', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.PASTOR] },
  { id: 'attendance_cfg', label: 'Attendance & QR Setup', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.PASTOR] },
  { id: 'access_control', label: 'Access Control (RBAC)', permittedRoles: [ROLE_KEYS.SUPER_ADMIN] },
  { id: 'safety_policy', label: 'Safety & Protection Policy', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.PASTOR] },
  { id: 'bank_acc', label: 'Bank Accounts & UPI', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.FINANCE_OFFICER] },
  { id: 'giving_cat', label: 'Tithe & Giving Categories', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.FINANCE_OFFICER] },
  { id: 'tax_80g', label: '80G Tax Engine Setup', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.FINANCE_OFFICER] },
  { id: 'fin_reports', label: 'Financial Audit Exports', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.PASTOR, ROLE_KEYS.FINANCE_OFFICER] },
  { id: 'payment_gw', label: 'Payment Gateway & UPI', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.FINANCE_OFFICER] },
  { id: 'theme_display', label: 'Theme & Liquid Polish', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.PASTOR, ROLE_KEYS.FINANCE_OFFICER] },
  { id: 'language_region', label: 'Language & Locale', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.PASTOR, ROLE_KEYS.FINANCE_OFFICER] },
  { id: 'mobile_sync', label: 'Mobile App Relay', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.PASTOR] },
  { id: 'whatsapp_hub', label: 'WhatsApp Messenger Hub', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.PASTOR] },
  { id: 'bible_hub', label: 'Scripture Display Engine', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.PASTOR] },
  { id: 'audit', label: 'Audit Trail & Security Logs', permittedRoles: [ROLE_KEYS.SUPER_ADMIN] },
  { id: 'service_req', label: 'Hardware Maintenance', permittedRoles: [ROLE_KEYS.SUPER_ADMIN, ROLE_KEYS.PASTOR] },
  { id: 'vault_drive', label: 'Local Drive Vault', permittedRoles: [ROLE_KEYS.SUPER_ADMIN] },
  { id: 'advanced_backup_cloud', label: 'Advanced Backup & Cloud Hub', permittedRoles: [ROLE_KEYS.SUPER_ADMIN] },
  { id: 'advanced_cfg', label: 'Advanced Engine Setup', permittedRoles: [ROLE_KEYS.SUPER_ADMIN] },
  { id: 'support_help', label: 'Support & Help Book', permittedRoles: ALL_CONSOLE_ROLES }
];

const normalizeRole = (role) => String(role || '').trim().toLowerCase().replace(/\s+/g, ' ');

export function normalizeConsoleRole(role) {
  const normalized = normalizeRole(role);
  if (!normalized) return null;

  if (
    normalized === 'super_admin'
    || normalized === 'super admin'
    || normalized.includes('senior pastor')
    || normalized.includes('super admin')
  ) {
    return ROLE_KEYS.SUPER_ADMIN;
  }

  if (
    normalized === 'pastor'
    || normalized.includes('branch pastor')
    || normalized.includes('associate pastor')
  ) {
    return ROLE_KEYS.PASTOR;
  }

  if (
    normalized === 'admin_staff'
    || normalized === 'admin staff'
    || normalized === 'admin'
    || normalized === 'staff'
    || normalized.includes('office admin')
    || normalized.includes('admin assistant')
  ) {
    return ROLE_KEYS.ADMIN_STAFF;
  }

  if (
    normalized === 'finance_officer'
    || normalized === 'finance officer'
    || normalized === 'finance'
    || normalized === 'accountant'
    || normalized === 'treasurer'
  ) {
    return ROLE_KEYS.FINANCE_OFFICER;
  }

  return null;
}

export function isAllowedConsoleRole(role) {
  const key = normalizeConsoleRole(role);
  return Boolean(key && ALLOWED_CONSOLE_ROLES.includes(key));
}

export function resolveRoleKey(role) {
  return normalizeConsoleRole(role);
}

export function getFinanceSubTabsForRole(role) {
  const roleKey = resolveRoleKey(role);
  if (!roleKey) return [];
  return FINANCE_SUB_TABS.filter((tab) => tab.permittedRoles.includes(roleKey));
}

export function canAccessSettingsSubTab(role, subTabId) {
  const roleKey = resolveRoleKey(role);
  if (!roleKey) return false;
  if (roleKey === ROLE_KEYS.SUPER_ADMIN) return true;
  const item = SETTINGS_SUB_TABS.find((s) => s.id === subTabId);
  if (!item) return false;
  return item.permittedRoles.includes(roleKey);
}

export function isFinanceDeskRole(role) {
  const roleKey = resolveRoleKey(role);
  return roleKey === ROLE_KEYS.SUPER_ADMIN || roleKey === ROLE_KEYS.FINANCE_OFFICER || roleKey === ROLE_KEYS.PASTOR;
}

export function isPersonalGivingRole(_role) {
  return false;
}
