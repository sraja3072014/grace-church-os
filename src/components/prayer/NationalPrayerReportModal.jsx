// src/components/prayer/NationalPrayerReportModal.jsx
import React, { useRef } from 'react';
import {
  X, Printer, Globe2, ShieldCheck, HeartHandshake,
  CheckCircle2, Flame, MapPin, Building2, Calendar
} from 'lucide-react';
import { ALL_INDIA_STATES } from './IndiaPrayerMap';

export default function NationalPrayerReportModal({
  isOpen,
  onClose,
  prayers = [],
  slots = [],
  session
}) {
  const printAreaRef = useRef(null);

  if (!isOpen) return null;

  // Tabulate Metrics
  const totalPrayers = prayers.length;
  const answeredPrayers = prayers.filter((p) => p.is_answered);
  const nationPrayers = prayers.filter((p) => p.category === 'NATION' || p.target_type === 'NATION');
  const statePrayers = prayers.filter((p) => p.category === 'STATE' || p.target_type === 'STATE');
  const churchPrayers = prayers.filter((p) => (
    p.category === 'CHURCH' || p.category === 'COMMUNITY_MEET' || p.category === 'HEALING' || p.category === 'FAMILY' || p.category === 'JOB'
  ));

  // 24/7 Slot Coverage Calculation
  const activeSlots = slots.filter((s) => s.status !== 'CANCELLED');
  const distinctHoursCovered = new Set(activeSlots.map((s) => Math.floor(Number(s.start_minute || 0) / 60))).size;
  const coveragePercent = Math.round((distinctHoursCovered / 24) * 100);

  // State-wise Breakdown
  const stateBreakdown = ALL_INDIA_STATES.map((state) => {
    const stateReqs = prayers.filter((p) => {
      const targetStateName = String(p.target_state || p.targetState || p.state || '').toLowerCase().trim();
      return targetStateName === state.id || targetStateName === state.name.toLowerCase() || targetStateName === state.code.toLowerCase();
    });
    const stateWatchers = slots.filter((s) => {
      if (s.status === 'CANCELLED') return false;
      const slotState = String(s.state || s.target_state || 'tamil-nadu').toLowerCase().trim();
      return slotState === state.id || slotState === state.name.toLowerCase();
    }).length;

    return {
      ...state,
      total: stateReqs.length,
      active: stateReqs.filter((p) => !p.is_answered).length,
      answered: stateReqs.filter((p) => p.is_answered).length,
      watchers: stateWatchers
    };
  }).filter((s) => s.total > 0 || s.watchers > 0 || ['tamil-nadu', 'kerala', 'karnataka', 'delhi', 'maharashtra'].includes(s.id));

  const handlePrint = () => {
    window.print();
  };

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-5 overflow-y-auto print:p-0 print:bg-white print:static"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-4xl bg-slate-900 border border-white/15 rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6 text-slate-100 max-h-[92vh] overflow-y-auto print:max-h-none print:overflow-visible print:border-none print:shadow-none print:bg-white print:text-black">
        
        {/* Modal Controls (Hidden in Print) */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 print:hidden">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Printer size={18} />
            </span>
            <div>
              <h3 className="text-sm font-bold text-white">National &amp; State Prayer Command Center Report</h3>
              <p className="text-[11px] text-slate-400">Ready for Sunday Bulletin, Intercessory Briefings &amp; PDF Export</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs shadow-lg shadow-cyan-500/20 active:scale-95 transition cursor-pointer"
            >
              <Printer size={14} />
              <span>Print / Save PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition cursor-pointer"
              aria-label="Close Report Modal"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* PRINTABLE DOCUMENT CONTAINER */}
        <div ref={printAreaRef} className="space-y-6 print:space-y-4">
          
          {/* Document Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b-2 border-cyan-500 pb-4 gap-4 print:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-700 flex items-center justify-center font-black text-white text-xl shadow-lg print:border print:border-slate-400 print:text-black">
                G
              </div>
              <div>
                <h1 className="text-lg font-black tracking-tight text-white print:text-black">
                  Grace Cathedral Church • GraceOS
                </h1>
                <p className="text-xs font-semibold text-cyan-400 print:text-slate-700 uppercase tracking-wider">
                  24/7 Church Watcher &amp; National Prayer Command Center Dossier
                </p>
              </div>
            </div>

            <div className="text-left sm:text-right font-mono text-[11px] text-slate-400 print:text-slate-600 leading-tight">
              <p className="font-bold text-slate-200 print:text-black">{todayFormatted}</p>
              <p>Generated by: {session?.name || 'Senior Pastor Office'}</p>
              <p className="text-[10px] text-emerald-400 print:text-emerald-700 font-bold">● Security: Verified Church Intercession Record</p>
            </div>
          </div>

          {/* KPI Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-center">
            <div className="p-3.5 rounded-2xl bg-slate-950 border border-white/10 print:border-slate-300 print:bg-slate-50">
              <span className="text-[10px] uppercase font-bold text-slate-400 print:text-slate-600 block">Total Prayers Raised</span>
              <span className="text-xl font-black text-white print:text-black font-sans mt-0.5 block">{totalPrayers}</span>
              <span className="text-[9px] text-cyan-400 print:text-cyan-700 block mt-0.5">Nationwide Intercession</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950 border border-white/10 print:border-slate-300 print:bg-slate-50">
              <span className="text-[10px] uppercase font-bold text-slate-400 print:text-slate-600 block">24/7 Chain Coverage</span>
              <span className="text-xl font-black text-amber-400 print:text-amber-700 font-sans mt-0.5 block">{coveragePercent}%</span>
              <span className="text-[9px] text-amber-300 print:text-amber-800 block mt-0.5">{distinctHoursCovered} of 24 Hours Filled</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950 border border-white/10 print:border-slate-300 print:bg-slate-50">
              <span className="text-[10px] uppercase font-bold text-slate-400 print:text-slate-600 block">Answered Testimonies</span>
              <span className="text-xl font-black text-emerald-400 print:text-emerald-700 font-sans mt-0.5 block">{answeredPrayers.length}</span>
              <span className="text-[9px] text-emerald-300 print:text-emerald-800 block mt-0.5">Praise Reports Recorded</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950 border border-white/10 print:border-slate-300 print:bg-slate-50">
              <span className="text-[10px] uppercase font-bold text-slate-400 print:text-slate-600 block">Active Watchers</span>
              <span className="text-xl font-black text-blue-400 print:text-blue-700 font-sans mt-0.5 block">{activeSlots.length}</span>
              <span className="text-[9px] text-blue-300 print:text-blue-800 block mt-0.5">Committed Intercessors</span>
            </div>
          </div>

          {/* Section: Category Distribution */}
          <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/10 print:border-slate-300 print:bg-transparent space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-300 print:text-black flex items-center gap-1.5">
              <Globe2 size={13} />
              <span>Intercession Stream Breakdown</span>
            </h4>
            <div className="grid grid-cols-3 gap-2 text-xs font-mono">
              <div className="p-2 rounded-xl bg-white/5 print:bg-slate-100 flex items-center justify-between">
                <span className="text-slate-300 print:text-slate-700">1. Nation Prayer Focus:</span>
                <strong className="text-white print:text-black">{nationPrayers.length}</strong>
              </div>
              <div className="p-2 rounded-xl bg-white/5 print:bg-slate-100 flex items-center justify-between">
                <span className="text-slate-300 print:text-slate-700">2. State Intercession:</span>
                <strong className="text-white print:text-black">{statePrayers.length}</strong>
              </div>
              <div className="p-2 rounded-xl bg-white/5 print:bg-slate-100 flex items-center justify-between">
                <span className="text-slate-300 print:text-slate-700">3. Church &amp; Community:</span>
                <strong className="text-white print:text-black">{churchPrayers.length}</strong>
              </div>
            </div>
          </div>

          {/* Section: State-by-State Prayer Matrix */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300 print:text-black flex items-center gap-1.5">
              <MapPin size={13} />
              <span>All India State-Wise Prayer &amp; Watcher Matrix</span>
            </h4>
            <div className="rounded-2xl border border-white/10 overflow-hidden bg-slate-950 print:border-slate-400">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-white/5 text-slate-400 border-b border-white/10 print:bg-slate-200 print:text-black text-[10px] uppercase">
                  <tr>
                    <th className="p-2.5">State &amp; Region</th>
                    <th className="p-2.5 text-center">Active Requests</th>
                    <th className="p-2.5 text-center">Answered</th>
                    <th className="p-2.5 text-center">24/7 Watchers</th>
                    <th className="p-2.5">Key Intercession Burden</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-300 print:divide-slate-300 print:text-black">
                  {stateBreakdown.map((row) => (
                    <tr key={row.id} className="hover:bg-white/[0.02]">
                      <td className="p-2.5 font-bold font-sans text-white print:text-black flex items-center gap-1.5">
                        <span>{row.name}</span>
                        <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-white/10 text-cyan-300 print:text-slate-700">
                          {row.code}
                        </span>
                      </td>
                      <td className="p-2.5 text-center font-bold text-cyan-400 print:text-black">{row.active}</td>
                      <td className="p-2.5 text-center font-bold text-emerald-400 print:text-black">{row.answered}</td>
                      <td className="p-2.5 text-center font-bold text-amber-400 print:text-black">{row.watchers}</td>
                      <td className="p-2.5 text-[11px] font-sans text-slate-400 print:text-slate-700 italic max-w-xs truncate">
                        {row.focus}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section: Answered Testimonies Highlight */}
          {answeredPrayers.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 print:text-black flex items-center gap-1.5">
                <CheckCircle2 size={13} />
                <span>Praise Reports &amp; Answered Testimonies (For Sunday Bulletin)</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {answeredPrayers.slice(0, 4).map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl bg-slate-950 border border-emerald-500/20 print:border-slate-300 print:bg-slate-50 space-y-1"
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono">
                      <span className="font-bold text-emerald-300 print:text-emerald-800">{item.author_name}</span>
                      <span className="text-slate-500">{new Date(item.updated_at || item.created_at).toLocaleDateString()}</span>
                    </div>
                    <p className="text-slate-200 print:text-black text-xs font-medium line-clamp-2">{item.description}</p>
                    {item.praise_report && (
                      <p className="text-[10px] text-emerald-400 print:text-emerald-700 italic border-t border-white/5 pt-1 mt-1">
                        "{item.praise_report}"
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Pastoral Endorsement Sign-off */}
          <div className="pt-6 border-t border-white/10 print:border-slate-400 flex items-end justify-between font-mono text-xs">
            <div>
              <p className="text-[10px] text-slate-400 print:text-slate-600">Issued by Command Center Authority:</p>
              <p className="font-bold text-white print:text-black font-sans mt-0.5">Rev. Dr. S. Johnraja</p>
              <p className="text-[10px] text-cyan-400 print:text-slate-700">Senior Pastor • Grace Cathedral Church</p>
            </div>
            <div className="text-right">
              <div className="border-b border-white/30 print:border-slate-400 w-40 mb-1" />
              <p className="text-[10px] text-slate-400 print:text-slate-600">Intercessory Lead / Signature</p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
