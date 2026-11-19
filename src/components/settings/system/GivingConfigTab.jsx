// src/components/settings/system/GivingConfigTab.jsx
import React, { useState } from 'react';
import { CreditCard, Plus, Trash2, Save } from 'lucide-react';
import { getCachedChurchSettings, saveChurchSettings } from '../../../utils/settingsSyncEngine';

export default function GivingConfigTab() {
  const [settings, setSettings] = useState(getCachedChurchSettings());
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    await saveChurchSettings({ 
      upi_vpa: settings.upi_vpa, 
      bank_details: settings.bank_details,
      giving_categories: settings.giving_categories
    }, 'ADMIN');
    setIsSaving(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <CreditCard className="text-indigo-400" /> Giving Configuration
        </h3>
        <button onClick={handleSave} disabled={isSaving} className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold">
          {isSaving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 space-y-4">
          <h4 className="text-sm font-bold text-white">Payment Endpoints</h4>
          <div>
            <label className="text-[10px] text-slate-400 block uppercase">Church UPI VPA</label>
            <input value={settings.upi_vpa} onChange={(e) => setSettings({...settings, upi_vpa: e.target.value})} className="w-full bg-slate-950 border border-white/10 rounded-lg p-2 text-sm text-white" />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] text-slate-400 block uppercase">Bank Details</label>
            {Object.entries(settings.bank_details).map(([key, val]) => (
              <input key={key} placeholder={key} value={val} onChange={(e) => setSettings({...settings, bank_details: {...settings.bank_details, [key]: e.target.value}})} className="w-full bg-slate-950 border border-white/10 rounded-lg p-2 text-xs text-white" />
            ))}
          </div>
        </div>

        <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 space-y-4">
          <h4 className="text-sm font-bold text-white">Giving Categories</h4>
          {settings.giving_categories.map((cat, idx) => (
            <div key={cat.id} className="flex gap-2 items-center">
              <input value={cat.label} onChange={(e) => {
                const cats = [...settings.giving_categories];
                cats[idx].label = e.target.value;
                setSettings({...settings, giving_categories: cats});
              }} className="flex-1 bg-slate-950 p-2 rounded-lg text-sm text-white" />
              <input type="checkbox" checked={cat.active} onChange={(e) => {
                 const cats = [...settings.giving_categories];
                 cats[idx].active = e.target.checked;
                 setSettings({...settings, giving_categories: cats});
              }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
