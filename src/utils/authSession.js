// src/utils/authSession.js
import { getVaultData, setVaultData } from './vaultStore';
import { ALLOWED_CONSOLE_ROLES, resolveRoleKey, ROLE_KEYS } from '../config/navigationConfig';

export function sanitizeStaffRecords(staffRecords) {
  return (Array.isArray(staffRecords) ? staffRecords : []).map((staff) => {
    const safeStaff = { ...(staff || {}) };
    delete safeStaff.password;
    delete safeStaff.passcode;

    if (safeStaff.raw_payload && typeof safeStaff.raw_payload === 'object') {
      const safePayload = { ...safeStaff.raw_payload };
      delete safePayload.password;
      delete safePayload.passcode;
      safeStaff.raw_payload = safePayload;
    }

    return safeStaff;
  });
}

export async function sanitizeStaffVault() {
  const staffRecords = await getVaultData('staff', []);
  const sanitizedRecords = sanitizeStaffRecords(staffRecords);
  if (JSON.stringify(sanitizedRecords) !== JSON.stringify(staffRecords)) {
    await setVaultData('staff', sanitizedRecords, false);
  }
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem('graceos_vault_staff');
  }
}

export async function buildAuthSession(authUser, supabase) {
  if (!authUser) return null;

  const metadata = authUser.user_metadata || {};
  const trustedAppRole = typeof authUser.app_metadata?.role === 'string'
    ? authUser.app_metadata.role.trim()
    : '';

  let staffProfile = null;
  if (supabase) {
    const { data, error } = await supabase
      .from('staff')
      .select('name, role, department, campus, phone, username')
      .eq('id', authUser.id)
      .maybeSingle();

    if (error) {
      console.warn('[Auth] Could not load the staff profile:', error.message);
    } else {
      staffProfile = data;
    }
  }

  // Evaluate candidate role strictly against the 4 console roles
  const candidateRole = trustedAppRole || staffProfile?.role || metadata.role || '';
  const resolvedRole = resolveRoleKey(candidateRole);

  // Reject immediately if the role is MEMBER, LEADER, or any non-console role
  if (!resolvedRole || !ALLOWED_CONSOLE_ROLES.includes(resolvedRole)) {
    console.warn('[Auth Security] Non-console role rejected during session build:', candidateRole);
    return null;
  }

  return {
    id: authUser.id,
    authUserId: authUser.id,
    email: authUser.email || '',
    username: staffProfile?.username || metadata.username || authUser.email || '',
    name: staffProfile?.name || metadata.name || authUser.email || 'GraceOS Staff',
    role: resolvedRole, // strictly 'SUPER_ADMIN' | 'PASTOR' | 'ADMIN_STAFF' | 'FINANCE_OFFICER'
    department: staffProfile?.department || metadata.department || resolvedRole,
    campus: staffProfile?.campus || metadata.campus || 'Headquarters',
    phone: staffProfile?.phone || metadata.phone || '',
    activeCampus: staffProfile?.campus || metadata.campus || 'Headquarters',
    isLoggedIn: true
  };
}

export function persistAuthSession(session) {
  if (!session) {
    localStorage.removeItem('graceos_auth_session');
    localStorage.removeItem('graceos_session');
    return;
  }

  const resolvedRole = resolveRoleKey(session.role);
  if (!resolvedRole || !ALLOWED_CONSOLE_ROLES.includes(resolvedRole)) {
    console.warn('[Auth Security] Rejected storing non-console session:', session.role);
    localStorage.removeItem('graceos_auth_session');
    localStorage.removeItem('graceos_session');
    return;
  }

  const { password, passcode, ...safeSession } = session;
  safeSession.role = resolvedRole;
  localStorage.setItem('graceos_auth_session', JSON.stringify(safeSession));
  localStorage.setItem('graceos_session', JSON.stringify(safeSession));
}
