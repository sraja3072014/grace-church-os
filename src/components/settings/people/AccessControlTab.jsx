import React, { useState, useEffect } from 'react';
import { ShieldCheck, Check, Save } from 'lucide-react';
import { getVaultData, setVaultData } from '../../../utils/vaultStore';
import { ROLE_KEYS, ROLE_LABELS } from '../../../config/navigationConfig';

export default function AccessControlTab() {
  // 4 Core Console Roles Matrix
  const defaultPermissions = {
    [ROLE_KEYS.SUPER_ADMIN]: {
      dashboard: true,
      members: true,
      finance: true,
      auditReports: true,
      branches: true,
      attendanceScan: true,
      pastoralCare: true,
      settings: true
    },
    [ROLE_KEYS.PASTOR]: {
      dashboard: true,
      members: true,
      finance: true, // view-only summary
      auditReports: true,
      branches: true,
      attendanceScan: true,
      pastoralCare: true,
      settings: true
    },
    [ROLE_KEYS.ADMIN_STAFF]: {
      dashboard: true,
      members: true,
      finance: false,
      auditReports: true,
      branches: false,
      attendanceScan: true,
      pastoralCare: false,
      settings: false
    },
    [ROLE_KEYS.FINANCE_OFFICER]: {
      dashboard: true,
      members: false,
      finance: true,
      auditReports: true,
      branches: false,
      attendanceScan: false,
      pastoralCare: false,
      settings: true // treasury sub-tabs only
    }
  };

  const [permissions, setPermissions] = useState(defaultPermissions);
  const [toast, setToast] = useState(false);

  useEffect(() => {
    async function loadPermissions() {
      const data = await getVaultData('role_permissions_matrix', defaultPermissions);
      // Ensure only the 4 console roles are maintained
      const sanitized = {
        [ROLE_KEYS.SUPER_ADMIN]: data?.[ROLE_KEYS.SUPER_ADMIN] || defaultPermissions[ROLE_KEYS.SUPER_ADMIN],
        [ROLE_KEYS.PASTOR]: data?.[ROLE_KEYS.PASTOR] || defaultPermissions[ROLE_KEYS.PASTOR],
        [ROLE_KEYS.ADMIN_STAFF]: data?.[ROLE_KEYS.ADMIN_STAFF] || defaultPermissions[ROLE_KEYS.ADMIN_STAFF],
        [ROLE_KEYS.FINANCE_OFFICER]: data?.[ROLE_KEYS.FINANCE_OFFICER] || defaultPermissions[ROLE_KEYS.FINANCE_OFFICER]
      };
      setPermissions(sanitized);
    }
    loadPermissions();
  }, []);

  const togglePermission = (roleKey, moduleKey) => {
    // Super Admin has full unrestricted permissions
    if (roleKey === ROLE_KEYS.SUPER_ADMIN) return;

    setPermissions((prev) => ({
      ...prev,
      [roleKey]: {
        ...prev[roleKey],
        [moduleKey]: !prev[roleKey]?.[moduleKey]
      }
    }));
  };

  const handleSave = async () => {
    await setVaultData('role_permissions_matrix', permissions, true);
    localStorage.setItem('graceos_role_permissions', JSON.stringify(permissions));
    setToast(true);
    setTimeout(() => setToast(false), 2500);
  };

  const modules = [
    { key: 'dashboard', label: 'Dashboard Overview' },
    { key: 'members', label: 'Member & Family Directory' },
    { key: 'finance', label: 'Treasury, Tithes & 80G' },
    { key: 'auditReports', label: 'Audit Reports & Exports' },
    { key: 'branches', label: 'Multi-Campus Network HQ' },
    { key: 'attendanceScan', label: 'Attendance & QR Desk' },
    { key: 'pastoralCare', label: 'Pastoral Prayer & Care' },
    { key: 'settings', label: 'Console System Settings' }
  ];

  const roleList = [
    { key: ROLE_KEYS.SUPER_ADMIN, label: 'Super Admin', desc: 'Senior Pastor & Executive Head', badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
    { key: ROLE_KEYS.PASTOR, label: 'Pastor', desc: 'Pastoral Care, Members & Ministries', badge: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
    { key: ROLE_KEYS.ADMIN_STAFF, label: 'Admin Staff', desc: 'Directory, Attendance & Operations', badge: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30' },
    { key: ROLE_KEYS.FINANCE_OFFICER, label: 'Finance Officer', desc: 'Treasury, Expenses & 80G Tax', badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' }
  ];

  return (
    <div className="flex flex-col gap-6 max-w-5xl select-none relative text-slate-100 pb-12">
      {toast && (
        <div className="fixed top-5 right-5 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs px-3.5 py-1.5 rounded-xl flex items-center gap-2 backdrop-blur-md shadow-2xl z-50 animate-in fade-in">
          <Check size={14} />
          <span>Security Matrix Updated Successfully!</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="p-5 rounded-2xl win11-card border border-white/10 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 shrink-0">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              Role-Based Access Control Matrix (RBAC Console)
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 font-mono">
                4 Console Roles
              </span>
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              Enforce desktop and web console privileges strictly for authorized staff officers.
            </p>
          </div>
        </div>

        <button 
          type="button"
          onClick={handleSave}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs shadow-lg shadow-cyan-500/20 active:scale-95 transition cursor-pointer"
        >
          <Save size={14} />
          <span>Save Security Matrix</span>
        </button>
      </div>

      {/* RBAC Table Matrix */}
      <div className="rounded-2xl border border-white/[0.08] overflow-x-auto bg-slate-950/60 shadow-xl">
        <table className="w-full text-left text-xs">
          <thead className="bg-white/[0.04] text-slate-400 border-b border-white/[0.06] font-mono text-[11px] uppercase">
            <tr>
              <th className="p-3.5 min-w-[200px]">Console Role</th>
              {modules.map((m) => (
                <th key={m.key} className="p-3.5 text-center min-w-[110px]">{m.label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04] text-slate-300">
            {roleList.map((r) => (
              <tr key={r.key} className="hover:bg-white/[0.02] transition">
                <td className="p-3.5">
                  <div className="flex flex-col gap-0.5">
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border w-fit ${r.badge}`}>
                      {r.label}
                    </span>
                    <span className="text-[10px] text-slate-400 mt-1">{r.desc}</span>
                  </div>
                </td>
                {modules.map((m) => {
                  const isChecked = permissions[r.key]?.[m.key] ?? false;
                  const isLocked = r.key === ROLE_KEYS.SUPER_ADMIN;

                  return (
                    <td key={m.key} className="p-3.5 text-center">
                      <button
                        type="button"
                        disabled={isLocked}
                        onClick={() => togglePermission(r.key, m.key)}
                        className={`w-7 h-7 rounded-lg inline-flex items-center justify-center transition border ${
                          isChecked
                            ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 shadow-sm'
                            : 'bg-white/5 text-slate-600 border-white/10 hover:border-white/20'
                        } ${isLocked ? 'cursor-not-allowed opacity-80' : 'cursor-pointer active:scale-90'}`}
                      >
                        {isChecked ? <Check size={14} /> : <span className="text-xs font-mono">•</span>}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
