// src/components/mobile/MobileGivingPortal.jsx
import React, { useState, useEffect } from 'react';
import { getCachedChurchSettings } from '../../utils/settingsSyncEngine';
import { getSupabase } from '../../utils/supabaseClient';

export default function MobileGivingPortal({ currentUser }) {
  const [settings] = useState(getCachedChurchSettings());
  const [amount, setAmount] = useState('');
  
  const handleGiving = (mode) => {
    const category = settings.giving_categories[0].id;
    if (mode === 'UPI') {
      window.location.href = `upi://pay?pa=${settings.upi_vpa}&pn=${encodeURIComponent(settings.church_name)}&am=${amount}&tn=${category}`;
    }
  };

  return (
    <div className="p-6 bg-slate-900 rounded-3xl border border-white/10 space-y-4">
      <h2 className="text-white font-bold text-lg">Support {settings.church_name}</h2>
      <input type="number" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full bg-slate-950 p-3 rounded-xl text-white" />
      <div className="grid grid-cols-3 gap-2">
        <button onClick={() => handleGiving('UPI')} className="p-3 bg-indigo-600 rounded-xl text-xs text-white">UPI</button>
        <button onClick={() => handleGiving('BANK')} className="p-3 bg-cyan-600 rounded-xl text-xs text-white">Bank</button>
        <button onClick={() => handleGiving('CASH')} className="p-3 bg-amber-600 rounded-xl text-xs text-white">Cash</button>
      </div>
    </div>
  );
}
