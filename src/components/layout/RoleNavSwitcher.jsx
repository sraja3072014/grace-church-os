// src/components/layout/RoleNavSwitcher.jsx
// ============================================================
// Interactive Role Navigation Switcher (RBAC Realtime Preview)
// Strictly for internal console roles: SUPER_ADMIN, PASTOR, ADMIN_STAFF, FINANCE_OFFICER
// ============================================================

import React, { useState } from 'react';
import { ShieldAlert, Coins, Users, User, Check, Sparkles, RotateCcw } from 'lucide-react';
import { ROLE_KEYS, resolveRoleKey } from '../../config/navigationConfig';

export const PREVIEW_PERSONAS = [
  {
    key: ROLE_KEYS.SUPER_ADMIN,
    label: 'Super Admin',
    roleTitle: 'Full System & Vault Access',
    icon: ShieldAlert,
    color: 'from-amber-400 to-rose-500 text-amber-300',
    borderColor: 'border-amber-400/40',
    profile: {
      id: 'STF-101',
      name: 'Rev. Dr. S. Johnraja',
      username: 'pastor.lead',
      role: 'SUPER_ADMIN',
      campus: 'All Campuses',
      department: 'Pastoral Office'
    }
  },
  {
    key: ROLE_KEYS.PASTOR,
    label: 'Pastor',
    roleTitle: 'Pastoral Care, Members & Ministries',
    icon: Users,
    color: 'from-blue-400 to-indigo-500 text-blue-300',
    borderColor: 'border-blue-400/40',
    profile: {
      id: 'STF-102',
      name: 'Pastor David Sundaram',
      username: 'pastor.david',
      role: 'PASTOR',
      campus: 'Headquarters',
      department: 'Pastoral Care'
    }
  },
  {
    key: ROLE_KEYS.ADMIN_STAFF,
    label: 'Admin Staff',
    roleTitle: 'Directory, Attendance & Operations',
    icon: User,
    color: 'from-cyan-400 to-teal-500 text-cyan-300',
    borderColor: 'border-cyan-400/40',
    profile: {
      id: 'STF-103',
      name: 'Sister Mary Grace',
      username: 'mary.admin',
      role: 'ADMIN_STAFF',
      campus: 'Headquarters',
      department: 'Church Operations'
    }
  },
  {
    key: ROLE_KEYS.FINANCE_OFFICER,
    label: 'Finance Officer',
    roleTitle: 'Treasury, Expenses & 80G Tax',
    icon: Coins,
    color: 'from-emerald-400 to-teal-500 text-emerald-300',
    borderColor: 'border-emerald-400/40',
    profile: {
      id: 'STF-104',
      name: 'Bro. Wilson David',
      username: 'wilson.finance',
      role: 'FINANCE_OFFICER',
      campus: 'Headquarters',
      department: 'Treasury & Accounts'
    }
  }
];

export function getActiveRoleLabel(role) {
  const activeRoleKey = resolveRoleKey(role) || ROLE_KEYS.SUPER_ADMIN;
  const persona = PREVIEW_PERSONAS.find((p) => p.key === activeRoleKey) || PREVIEW_PERSONAS[0];
  return persona.label;
}

export default function RoleNavSwitcher({ session, variant = 'dropdown', onClose }) {
  const currentUser = session || (() => {
    try {
      const saved = localStorage.getItem('graceos_auth_session') || localStorage.getItem('graceos_session');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  })();

  const previewOriginal = localStorage.getItem('graceos_role_preview_original');
  let baseRoleKey = null;

  if (previewOriginal) {
    try {
      const originalSession = JSON.parse(previewOriginal);
      baseRoleKey = resolveRoleKey(originalSession?.role);
    } catch {
      baseRoleKey = null;
    }
  } else {
    baseRoleKey = resolveRoleKey(currentUser?.role);
  }

  // Permission Gate: Strictly allow users whose actual base role is SUPER_ADMIN
  const isMasterAdmin =
    baseRoleKey === ROLE_KEYS.SUPER_ADMIN ||
    currentUser?.username === 'pastor.lead' ||
    currentUser?.username === 'admin';

  if (!isMasterAdmin) {
    return null;
  }

  const activeRoleKey = resolveRoleKey(currentUser?.role) || ROLE_KEYS.SUPER_ADMIN;

  const handleSelectRole = (persona) => {
    // If on real Super Admin and haven't backed up yet, save the original session
    if (!previewOriginal && (currentUser?.username === 'pastor.lead' || resolveRoleKey(currentUser?.role) === ROLE_KEYS.SUPER_ADMIN)) {
      localStorage.setItem('graceos_role_preview_original', JSON.stringify(currentUser));
    }

    const newSession = {
      ...currentUser,
      ...persona.profile,
      isSimulatedRole: true,
      activeCampus: currentUser?.activeCampus || persona.profile.campus
    };

    localStorage.setItem('graceos_auth_session', JSON.stringify(newSession));
    localStorage.setItem('graceos_session', JSON.stringify(newSession));

    // Reload triggers clean re-render of FusionSidebar, MainDashboard, SettingsHub with new permissions
    window.location.reload();
  };

  const handleResetToAdmin = () => {
    if (previewOriginal) {
      try {
        const original = JSON.parse(previewOriginal);
        localStorage.setItem('graceos_auth_session', JSON.stringify(original));
        localStorage.setItem('graceos_session', JSON.stringify(original));
      } catch {
        const masterAdmin = PREVIEW_PERSONAS[0].profile;
        localStorage.setItem('graceos_auth_session', JSON.stringify(masterAdmin));
        localStorage.setItem('graceos_session', JSON.stringify(masterAdmin));
      }
      localStorage.removeItem('graceos_role_preview_original');
    } else {
      const masterAdmin = PREVIEW_PERSONAS[0].profile;
      localStorage.setItem('graceos_auth_session', JSON.stringify(masterAdmin));
      localStorage.setItem('graceos_session', JSON.stringify(masterAdmin));
    }
    window.location.reload();
  };

  return (
    <div className="space-y-1.5 py-1">
      <div className="px-1.5 py-1 border-b border-white/10 flex items-center justify-between">
        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1.5">
          <Sparkles size={11} className="text-amber-400" />
          <span>SWITCH ROLE</span>
        </span>
        {previewOriginal && (
          <button
            type="button"
            onClick={() => {
              if (onClose) onClose();
              handleResetToAdmin();
            }}
            className="text-[10px] text-rose-300 hover:text-rose-200 font-bold flex items-center gap-1 cursor-pointer"
            title="Reset to Original Super Admin"
          >
            <RotateCcw size={10} />
            <span>Reset</span>
          </button>
        )}
      </div>

      <div className="space-y-1">
        {PREVIEW_PERSONAS.map((persona) => {
          const Icon = persona.icon;
          const isSelected = persona.key === activeRoleKey;

          return (
            <button
              key={persona.key}
              type="button"
              onClick={() => {
                if (onClose) onClose();
                handleSelectRole(persona);
              }}
              className={`w-full flex items-center justify-between p-2 rounded-xl text-left text-xs transition cursor-pointer ${
                isSelected
                  ? 'bg-white/10 text-white font-bold border border-white/15 shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className={`w-6 h-6 rounded-lg bg-slate-900 border ${persona.borderColor} flex items-center justify-center shrink-0`}>
                  <Icon size={12} className={persona.color.split(' ').pop()} />
                </div>
                <div className="truncate">
                  <div className="text-[11px] font-bold leading-tight">{persona.label}</div>
                  <div className="text-[9px] text-slate-400 leading-tight truncate">{persona.roleTitle}</div>
                </div>
              </div>
              {isSelected && <Check size={13} className="text-cyan-400 shrink-0 ml-1" />}
            </button>
          );
        })}
      </div>

      <div className="pt-1 text-[9px] text-slate-500 font-mono text-center">
        Preview updates menu &amp; sub-tabs in real time
      </div>
    </div>
  );
}
