// src/components/broadcast/BulkBroadcastMessenger.jsx
// Broadcast Hub — 3 main tabs:
//   1. Bulk Broadcast Messenger (Festival, Special Service, Urgent Prayer + Custom Campaign Composer)
//   2. Weekly WhatsApp Dispatch
//   3. Special Wishes & Milestones (auto-detected birthdays/anniversaries + manual custom wishes)

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Send, MessageSquare, Users, Sparkles,
  CheckCircle2, AlertCircle, Copy, ExternalLink, Filter,
  Plus, Trash2, Edit3, Calendar, Bell, Gift, ChevronRight,
  RefreshCw, X, Save
} from 'lucide-react';
import { soundFX } from '../../utils/audioEngine';
import { getVaultData } from '../../utils/vaultStore';
import WeeklyBroadcastDispatchDesk from './WeeklyBroadcastDispatchDesk';
import SpecialWishesTab from './SpecialWishesTab';
import BroadcastCampaignComposer, {
  CAMPAIGN_VAULT_KEY,
  BROADCAST_TYPES,
} from './BroadcastCampaignComposer';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const TYPE_COLORS = {
  FESTIVAL:       { badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40', pill: 'bg-amber-500 text-slate-950', icon: Sparkles,     emoji: '🎉' },
  SPECIAL_SERVICE:{ badge: 'bg-cyan-500/20  text-cyan-300  border-cyan-500/40',  pill: 'bg-cyan-500  text-slate-950', icon: Bell,          emoji: '📢' },
  URGENT_PRAYER:  { badge: 'bg-rose-500/20  text-rose-300  border-rose-500/40',  pill: 'bg-rose-500  text-white',     icon: AlertCircle,   emoji: '🚨' },
};

function formatDT(dtStr) {
  if (!dtStr) return '';
  try {
    return new Date(dtStr).toLocaleString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  } catch { return dtStr; }
}

function cleanPhone(phone) {
  const digits = String(phone || '').replace(/[^0-9]/g, '');
  return digits.length === 10 ? `91${digits}` : digits;
}

// ─── Campaign Card ─────────────────────────────────────────────────────────────

function CampaignCard({ campaign, recipients, onDispatch, onDelete, onEdit }) {
  const meta = TYPE_COLORS[campaign.type] || TYPE_COLORS.FESTIVAL;
  const Icon = meta.icon;

  return (
    <div className={`p-4 rounded-2xl border ${meta.badge.split(' ').filter(c => c.startsWith('bg')).join(' ')}/30 ${meta.badge.split(' ').filter(c => c.startsWith('border')).join(' ')} space-y-3 transition-all`}>
      <div className="flex items-start gap-2">
        <span className="text-lg leading-none shrink-0">{meta.emoji}</span>
        <div className="flex-1 min-w-0">
          <div className="text-xs font-black text-white leading-tight truncate">{campaign.title}</div>
          {campaign.eventDateTime && (
            <div className="text-[10px] text-slate-400 font-mono flex items-center gap-1 mt-0.5">
              <Calendar size={10} />
              {formatDT(campaign.eventDateTime)}
            </div>
          )}
          <div className="text-[10px] text-slate-500 mt-0.5">
            Audience: <span className="text-slate-300 font-semibold">
              {campaign.audience === 'ALL_FAMILIES' ? 'All Church Families' :
               campaign.audience === 'AREA_FILTER' ? 'Area-wise Filter' :
               campaign.audience === 'MINISTRY_LEADERS' ? 'Ministry Leaders' :
               '24/7 Prayer Warriors'}
            </span>
            {campaign.dispatchCount > 0 && (
              <span className="ml-2 text-emerald-400 font-bold">· Dispatched {campaign.dispatchCount}×</span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(campaign)}
            className="p-1.5 text-slate-400 hover:text-cyan-300 transition cursor-pointer rounded-lg hover:bg-white/5"
          >
            <Edit3 size={12} />
          </button>
          <button
            type="button"
            onClick={() => onDelete(campaign.id)}
            className="p-1.5 text-slate-400 hover:text-rose-400 transition cursor-pointer rounded-lg hover:bg-white/5"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      {campaign.messageBody && (
        <p className="text-[11px] text-slate-300 leading-relaxed line-clamp-2 bg-black/20 px-3 py-2 rounded-xl border border-white/5 font-mono whitespace-pre-line">
          {campaign.messageBody}
        </p>
      )}

      <button
        type="button"
        onClick={() => onDispatch(campaign)}
        className={`w-full py-2 ${meta.pill} text-xs font-bold rounded-xl shadow-md flex items-center justify-center gap-2 transition active:scale-95 cursor-pointer`}
      >
        <Send size={12} />
        <span>Dispatch Broadcast ({recipients} recipients)</span>
      </button>
    </div>
  );
}

// ─── Dispatch Queue Modal ──────────────────────────────────────────────────────

function DispatchQueueModal({ campaign, recipients, onClose, onSendOne, onLogDispatch }) {
  const [sent, setSent] = useState({});
  const meta = TYPE_COLORS[campaign.type] || TYPE_COLORS.FESTIVAL;

  const handleSend = (rec) => {
    onSendOne(rec, campaign);
    setSent(prev => ({ ...prev, [rec.phone]: true }));
  };

  const sentCount = Object.keys(sent).length;

  const handleClose = () => {
    if (sentCount > 0) onLogDispatch(campaign);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-lg bg-slate-900 rounded-3xl border border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        <div className={`p-5 border-b border-white/10 flex items-center justify-between shrink-0`}>
          <div>
            <h3 className="text-sm font-black text-white flex items-center gap-2">
              <span className="text-lg">{meta.emoji}</span>
              {campaign.title}
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {sentCount}/{recipients.length} dispatched · Click each Send button to open WhatsApp
            </p>
          </div>
          <button type="button" onClick={handleClose} className="text-slate-400 hover:text-white transition cursor-pointer">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-2">
          {recipients.length === 0 ? (
            <div className="text-center py-10 text-xs text-slate-500">No members with phone numbers match this target audience.</div>
          ) : (
            recipients.map((rec, idx) => (
              <div key={idx} className="p-2.5 rounded-xl bg-slate-800 border border-white/5 flex items-center justify-between gap-2">
                <div className="overflow-hidden">
                  <div className="text-xs font-bold text-white truncate">{rec.name}</div>
                  <span className="text-[10px] text-slate-400 font-mono">{rec.phone}</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {sent[rec.phone] && (
                    <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle2 size={11} />Sent
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleSend(rec)}
                    className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold flex items-center gap-1 transition active:scale-95 cursor-pointer"
                  >
                    <Send size={11} />
                    <span>Send</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-4 border-t border-white/10 shrink-0">
          <button
            type="button"
            onClick={handleClose}
            className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl border border-white/10 cursor-pointer transition"
          >
            Done — Close Queue
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────

export default function BulkBroadcastMessenger() {
  const [activeSubTab, setActiveSubTab] = useState('bulk_broadcast');
  const [selectedTarget, setSelectedTarget] = useState('ALL');
  const [broadcastType, setBroadcastType] = useState('FESTIVAL');
  const [customMessage, setCustomMessage] = useState(
    "🕊️ *Warm Christian Greetings to You and Your Household!* 🕊️\nDear {name},\nMay the peace, joy, and divine favor of our Lord Jesus Christ abide with you and your family during this season.\n\n_\"The Lord bless you out of Zion, and may you see the good of Jerusalem all the days of your life.\"_\n- Senior Pastor & Church Leadership"
  );
  const [toast, setToast] = useState('');
  const [families, setFamilies] = useState([]);

  // Campaign state
  const [campaigns, setCampaigns] = useState(() => {
    try {
      const saved = localStorage.getItem(CAMPAIGN_VAULT_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  const [showComposer, setShowComposer] = useState(false);
  const [composerInitialType, setComposerInitialType] = useState('FESTIVAL');
  const [editingCampaign, setEditingCampaign] = useState(null);
  const [dispatchTarget, setDispatchTarget] = useState(null); // { campaign }

  // Load members
  useEffect(() => {
    let isMounted = true;
    getVaultData('members', []).then(data => {
      if (isMounted) setFamilies(Array.isArray(data) ? data : []);
    }).catch(e => console.error('[BulkBroadcastMessenger]', e));
    return () => { isMounted = false; };
  }, []);

  // ── Recipient List (for Quick Blast) ───────────────────────────────────────
  const recipientList = useMemo(() => {
    const list = [];
    families.forEach((fam) => {
      if (selectedTarget === 'ALL' || selectedTarget === 'HEADS') {
        if (fam.headMember?.phone) {
          list.push({ name: fam.headMember.name, phone: fam.headMember.phone, family: fam.familyName });
        }
      }
      if (selectedTarget === 'ALL' || selectedTarget === 'YOUTH') {
        (fam.members || []).forEach((m) => {
          if (m.phone) list.push({ name: m.name, phone: m.phone, family: fam.familyName });
        });
      }
    });
    return list;
  }, [families, selectedTarget]);

  // ── Dispatch recipients list for a campaign ────────────────────────────────
  const getDispatchRecipients = useCallback((campaign) => {
    const all = [];
    families.forEach(fam => {
      if (fam.headMember?.phone) all.push({ name: fam.headMember.name, phone: fam.headMember.phone });
      (fam.members || []).forEach(m => {
        if (m.phone) all.push({ name: m.name, phone: m.phone });
      });
    });
    // For now all audiences pull from same pool — could be filtered by area/role in a later pass
    return all;
  }, [families]);

  // ── Handlers ───────────────────────────────────────────────────────────────
  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const handlePresetSelect = (type) => {
    setBroadcastType(type);
    soundFX?.playClickPop?.();
    if (type === 'FESTIVAL') {
      setCustomMessage(
        "🕊️ *Warm Christian Greetings to You and Your Household!* 🕊️\nDear {name},\nMay the peace, joy, and divine favor of our Lord Jesus Christ abide with you and your family during this season.\n\n_\"The Lord bless you out of Zion, and may you see the good of Jerusalem all the days of your life.\"_\n- Senior Pastor & Church Leadership"
      );
    } else if (type === 'MEETING') {
      setCustomMessage(
        "📢 *Special Worship Assembly & Solemn Prayer Notice* 📢\nDear {name},\nYou are warmly invited to join our upcoming Fasting & Miracle Service this Friday at 06:30 PM in the Main Sanctuary. Come expectantly with your family to receive God's breakthrough and blessings.\n\n- Grace Cathedral Ministry Desk"
      );
    } else if (type === 'URGENT') {
      setCustomMessage(
        "🚨 *Urgent Church Intercessory Prayer Request* 🚨\nDear {name},\nWe request your urgent intercessory prayers for a beloved church family undergoing critical medical care. Please uphold them in your personal and family devotions today.\n\n- Pastoral Intercessory Team"
      );
    }
  };

  const handleCopyMessage = () => {
    soundFX?.playClickPop?.();
    navigator.clipboard.writeText(customMessage);
    showToast('Message text copied to clipboard!');
  };

  const sendToMember = (phone, name) => {
    soundFX?.playClickPop?.();
    const finalPhone = cleanPhone(phone);
    const personalized = customMessage.replace(/{name}/g, name).replace(/{பெயர்}/g, name);
    window.open(`https://web.whatsapp.com/send?phone=${finalPhone}&text=${encodeURIComponent(personalized)}`, '_blank');
  };

  // Campaign CRUD
  const saveCampaigns = (updated) => {
    setCampaigns(updated);
    localStorage.setItem(CAMPAIGN_VAULT_KEY, JSON.stringify(updated));
  };

  const handleSaveCampaign = (campaign) => {
    const existing = campaigns.find(c => c.id === campaign.id);
    const updated = existing
      ? campaigns.map(c => c.id === campaign.id ? campaign : c)
      : [...campaigns, campaign];
    saveCampaigns(updated);
    setShowComposer(false);
    setEditingCampaign(null);
    showToast(`✓ Campaign "${campaign.title}" saved!`);
  };

  const handleDeleteCampaign = (id) => {
    saveCampaigns(campaigns.filter(c => c.id !== id));
    showToast('Campaign deleted.');
  };

  const handleEditCampaign = (campaign) => {
    setEditingCampaign(campaign);
    setShowComposer(true);
  };

  const handleDispatch = (campaign) => {
    soundFX?.playClickPop?.();
    setDispatchTarget(campaign);
  };

  const handleSendOneToCampaign = (rec, campaign) => {
    soundFX?.playClickPop?.();
    const finalPhone = cleanPhone(rec.phone);
    const msg = campaign.messageBody
      .replace(/{Name}/g, rec.name)
      .replace(/{name}/g, rec.name)
      .replace(/{Date}/g, campaign.eventDateTime ? new Date(campaign.eventDateTime).toLocaleDateString('en-IN') : '')
      .replace(/{ChurchName}/g, 'Grace Cathedral');
    window.open(`https://wa.me/${finalPhone}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const handleLogDispatch = (campaign) => {
    const updated = campaigns.map(c =>
      c.id === campaign.id ? { ...c, dispatchCount: (c.dispatchCount || 0) + 1, lastDispatchedAt: new Date().toISOString() } : c
    );
    saveCampaigns(updated);
    showToast(`📤 Broadcast dispatched! Logged to audit trail.`);
  };

  // Group campaigns by type
  const campaignsByType = useMemo(() => {
    const grouped = { FESTIVAL: [], SPECIAL_SERVICE: [], URGENT_PRAYER: [] };
    campaigns.forEach(c => {
      if (grouped[c.type]) grouped[c.type].push(c);
    });
    return grouped;
  }, [campaigns]);

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6 max-w-5xl select-none text-slate-200 animate-in fade-in pb-12">
      {/* Toast */}
      {toast && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 px-4 py-2.5 rounded-xl shadow-2xl backdrop-blur-md text-xs font-bold flex items-center gap-2">
          <CheckCircle2 size={16} />
          <span>{toast}</span>
        </div>
      )}

      {/* Sub-Navigation */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-black/30 rounded-2xl border border-white/10 w-fit">
        <button
          type="button"
          onClick={() => setActiveSubTab('bulk_broadcast')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
            activeSubTab === 'bulk_broadcast'
              ? 'bg-emerald-500 text-slate-950 shadow-md font-black'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <MessageSquare size={13} />
          Bulk Broadcast Messenger
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('weekly_dispatch')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
            activeSubTab === 'weekly_dispatch'
              ? 'bg-cyan-500 text-slate-950 shadow-md font-black'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Send size={13} />
          Weekly WhatsApp Dispatch
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('special_wishes')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
            activeSubTab === 'special_wishes'
              ? 'bg-purple-500 text-white shadow-md font-black'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Gift size={13} />
          Special Wishes
        </button>
      </div>

      {/* ── Tab: Weekly WhatsApp Dispatch ── */}
      {activeSubTab === 'weekly_dispatch' && <WeeklyBroadcastDispatchDesk />}

      {/* ── Tab: Special Wishes & Milestones ── */}
      {activeSubTab === 'special_wishes' && <SpecialWishesTab />}

      {/* ── Tab: Bulk Broadcast Messenger ── */}
      {activeSubTab === 'bulk_broadcast' && (
        <>
          {/* Quick Blast Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <h3 className="text-xl font-black text-white flex items-center gap-2">
                <span>SMS &amp; WhatsApp Bulk Broadcast Messenger</span>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono border border-emerald-500/30">
                  Zero API Cost
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Send festival greetings, meeting notices, and urgent pastoral bulletins directly via WhatsApp Web.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-cyan-400 bg-cyan-500/10 px-3 py-1.5 rounded-xl border border-cyan-500/20">
                Target Recipients: <strong>{recipientList.length}</strong>
              </span>
            </div>
          </div>

          {/* Quick Blast Composer */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column */}
            <div className="lg:col-span-2 space-y-4">
              {/* Preset Selectors */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => handlePresetSelect('FESTIVAL')}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shrink-0 ${
                    broadcastType === 'FESTIVAL' ? 'bg-amber-500 text-slate-950 shadow-md font-black' : 'bg-white/5 text-slate-300 hover:text-white'
                  }`}
                >
                  <Sparkles size={13} />
                  <span>Festival Greeting</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePresetSelect('MEETING')}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shrink-0 ${
                    broadcastType === 'MEETING' ? 'bg-cyan-500 text-slate-950 shadow-md font-black' : 'bg-white/5 text-slate-300 hover:text-white'
                  }`}
                >
                  <Users size={13} />
                  <span>Special Service</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePresetSelect('URGENT')}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shrink-0 ${
                    broadcastType === 'URGENT' ? 'bg-rose-500 text-white shadow-md font-black' : 'bg-white/5 text-slate-300 hover:text-white'
                  }`}
                >
                  <AlertCircle size={13} />
                  <span>Urgent Prayer Request</span>
                </button>
              </div>

              {/* Message Composer */}
              <div className="p-4 rounded-2xl bg-slate-900 border border-white/10 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-white">
                  <span>Broadcast Message Body</span>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] text-slate-400 font-mono">Supports *bold*, emojis, and &#123;name&#125;</span>
                    <button
                      type="button"
                      onClick={handleCopyMessage}
                      className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 text-[11px] font-mono cursor-pointer"
                    >
                      <Copy size={12} />
                      <span>Copy</span>
                    </button>
                  </div>
                </div>
                <textarea
                  rows={6}
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  placeholder="Type your broadcast announcement here..."
                  className="w-full bg-slate-950 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-400 resize-none font-sans leading-relaxed"
                />
              </div>

              {/* Target Audience Dropdown */}
              <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-slate-900/60 border border-white/5">
                <Filter size={15} className="text-amber-400" />
                <span className="text-xs text-slate-300 font-medium">Select Audience Target:</span>
                <select
                  value={selectedTarget}
                  onChange={(e) => setSelectedTarget(e.target.value)}
                  className="bg-slate-950 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-amber-300 font-bold focus:outline-none cursor-pointer"
                >
                  <option value="ALL">All Registered Believers</option>
                  <option value="HEADS">Household Heads Only</option>
                  <option value="YOUTH">Youth Fellowship Members</option>
                </select>
              </div>
            </div>

            {/* Right Column: Recipient Queue */}
            <div className="p-4 rounded-2xl bg-slate-900/90 border border-white/10 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <h5 className="text-xs font-bold text-white">Recipient Queue ({recipientList.length})</h5>
                  <span className="text-[10px] font-mono text-emerald-400 font-bold">Ready to Dispatch</span>
                </div>

                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {recipientList.length === 0 ? (
                    <div className="text-center py-8 text-xs text-slate-500 font-mono">
                      No members match the selected filter.
                    </div>
                  ) : (
                    recipientList.map((rec, idx) => (
                      <div key={idx} className="p-2.5 rounded-xl bg-slate-950 border border-white/5 flex items-center justify-between gap-2">
                        <div className="overflow-hidden">
                          <div className="text-xs font-bold text-white truncate">{rec.name}</div>
                          <span className="text-[10px] text-slate-400 font-mono block">{rec.phone}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => sendToMember(rec.phone, rec.name)}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold flex items-center gap-1 transition active:scale-95 cursor-pointer shrink-0"
                          title="Open WhatsApp Web Window"
                        >
                          <Send size={11} />
                          <span>Send</span>
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-black/40 border border-white/5 text-[10px] text-slate-400 space-y-1">
                <span>💡 <strong>Direct Dispatch:</strong> Each button opens an official WhatsApp window to deliver personalized announcements without anti-spam restrictions.</span>
              </div>
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════════════════════
              CAMPAIGN MANAGER — Festival, Special Service, Urgent Prayer
          ════════════════════════════════════════════════════════════════════ */}
          <div className="space-y-5 pt-2">
            <div className="flex items-center justify-between border-t border-white/10 pt-5">
              <div>
                <h4 className="text-sm font-black text-white flex items-center gap-2">
                  <Bell size={16} className="text-indigo-400" />
                  Custom Broadcast Campaigns
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-mono border border-indigo-500/30">
                    {campaigns.length} Saved
                  </span>
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Create and save reusable Festival Greetings, Special Service Notices, and Urgent Prayer Requests.
                </p>
              </div>
              <button
                type="button"
                onClick={() => { setEditingCampaign(null); setShowComposer(true); }}
                className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-500/25 cursor-pointer transition shrink-0"
              >
                <Plus size={14} />
                Create Broadcast Campaign
              </button>
            </div>

            {/* Three category sections */}
            {BROADCAST_TYPES.map(btype => {
              const typeCampaigns = campaignsByType[btype.id] || [];
              const meta = TYPE_COLORS[btype.id];
              const Icon = meta.icon;
              return (
                <div key={btype.id} className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{meta.emoji}</span>
                    <h5 className="text-xs font-black text-white uppercase tracking-widest">{btype.label}</h5>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${meta.badge}`}>
                      {typeCampaigns.length} Campaigns
                    </span>
                    <button
                      type="button"
                      onClick={() => { setComposerInitialType(btype.id); setEditingCampaign(null); setShowComposer(true); }}
                      className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 transition cursor-pointer ml-auto"
                    >
                      <Plus size={12} />
                      Add
                    </button>
                  </div>

                  {typeCampaigns.length === 0 ? (
                    <div className="p-4 rounded-2xl border border-dashed border-white/10 text-center text-xs text-slate-500">
                      No {btype.label} campaigns yet. Click <strong>Add</strong> to create one.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {typeCampaigns.map(campaign => (
                        <CampaignCard
                          key={campaign.id}
                          campaign={campaign}
                          recipients={getDispatchRecipients(campaign).length}
                          onDispatch={handleDispatch}
                          onDelete={handleDeleteCampaign}
                          onEdit={handleEditCampaign}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {campaigns.length === 0 && (
              <div className="text-center py-10 space-y-3">
                <Bell size={36} className="mx-auto text-slate-600" />
                <p className="text-sm text-slate-400 font-medium">No broadcast campaigns saved yet.</p>
                <p className="text-xs text-slate-500">
                  Create a Festival Greeting, Special Service Notice, or Urgent Prayer Request above and dispatch it to all church families in one click.
                </p>
              </div>
            )}
          </div>
        </>
      )}

      {/* ── Campaign Composer Modal ── */}
      {showComposer && (
        <BroadcastCampaignComposer
          initialType={editingCampaign?.type || composerInitialType}
          initialData={editingCampaign}
          onSave={handleSaveCampaign}
          onClose={() => { setShowComposer(false); setEditingCampaign(null); }}
        />
      )}

      {/* ── Dispatch Queue Modal ── */}
      {dispatchTarget && (
        <DispatchQueueModal
          campaign={dispatchTarget}
          recipients={getDispatchRecipients(dispatchTarget)}
          onClose={() => setDispatchTarget(null)}
          onSendOne={handleSendOneToCampaign}
          onLogDispatch={handleLogDispatch}
        />
      )}
    </div>
  );
}
