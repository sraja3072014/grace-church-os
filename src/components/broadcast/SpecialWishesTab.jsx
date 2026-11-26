// src/components/broadcast/SpecialWishesTab.jsx
// Special Wishes & Milestones Tab — Birthday, Wedding Anniversary, Shop Opening/Anniversary,
// House Warming, and Custom Blessings. Auto-scans church members, plus fully manual custom wish creation.

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Gift, Heart, Star, Cake, Home, Briefcase, Plus, X, Send, Copy,
  CheckCircle2, ChevronRight, Calendar, Phone, Sparkles, AlertCircle,
  RefreshCw, Edit3, Trash2
} from 'lucide-react';
import { getVaultData } from '../../utils/vaultStore';
import { soundFX } from '../../utils/audioEngine';

// ─── Constants ────────────────────────────────────────────────────────────────

const WISH_CATEGORIES = [
  { id: 'BIRTHDAY',          label: 'Birthday',                icon: Cake,     color: 'amber',  emoji: '🎂' },
  { id: 'WEDDING_ANNIVERSARY', label: 'Wedding Anniversary',  icon: Heart,    color: 'rose',   emoji: '💑' },
  { id: 'SHOP_OPENING',      label: 'Shop / Business Opening', icon: Briefcase, color: 'cyan',  emoji: '🏪' },
  { id: 'SHOP_ANNIVERSARY',  label: 'Business Anniversary',   icon: Star,     color: 'indigo', emoji: '🌟' },
  { id: 'HOUSE_WARMING',     label: 'House Warming',           icon: Home,     color: 'emerald', emoji: '🏠' },
  { id: 'CUSTOM',            label: 'Custom Blessing',         icon: Gift,     color: 'purple', emoji: '🎁' },
];

const CATEGORY_COLORS = {
  amber:   { bg: 'bg-amber-500/15',   border: 'border-amber-500/35',   text: 'text-amber-300',   badge: 'bg-amber-500/25 text-amber-300 border-amber-500/40' },
  rose:    { bg: 'bg-rose-500/15',    border: 'border-rose-500/35',    text: 'text-rose-300',    badge: 'bg-rose-500/25 text-rose-300 border-rose-500/40' },
  cyan:    { bg: 'bg-cyan-500/15',    border: 'border-cyan-500/35',    text: 'text-cyan-300',    badge: 'bg-cyan-500/25 text-cyan-300 border-cyan-500/40' },
  indigo:  { bg: 'bg-indigo-500/15',  border: 'border-indigo-500/35',  text: 'text-indigo-300',  badge: 'bg-indigo-500/25 text-indigo-300 border-indigo-500/40' },
  emerald: { bg: 'bg-emerald-500/15', border: 'border-emerald-500/35', text: 'text-emerald-300', badge: 'bg-emerald-500/25 text-emerald-300 border-emerald-500/40' },
  purple:  { bg: 'bg-purple-500/15',  border: 'border-purple-500/35',  text: 'text-purple-300',  badge: 'bg-purple-500/25 text-purple-300 border-purple-500/40' },
};

const VAULT_KEY = 'graceos_special_wishes';

const AUTO_TEMPLATES = {
  BIRTHDAY: (name) =>
`🎂 *Happy Birthday, Dear ${name}!* 🎂

"The LORD bless you and keep you; the LORD make His face shine upon you and be gracious to you." — Numbers 6:24-25

May your birthday usher in a fresh season of God's favour, divine health, and abundant joy for you and your household!

With Love & Blessings,
_Grace Cathedral Family_`,

  WEDDING_ANNIVERSARY: (name) =>
`💑 *Happy Wedding Anniversary, Dear ${name}!* 💑

"He who finds a wife finds a good thing, and obtains favour from the LORD." — Proverbs 18:22

Congratulations on another blessed year of covenant love! May the Lord strengthen and multiply the grace upon your marriage and home.

With Warm Blessings,
_Grace Cathedral Family_`,

  SHOP_OPENING: (name, business) =>
`🏪 *Congratulations on Your Grand Opening, Dear ${name}!* 🏪

"Commit to the LORD whatever you do, and He will establish your plans." — Proverbs 16:3

We rejoice with you as you launch *${business || 'your new business'}* today! May every customer who enters your doors be a blessing, and may God crown your enterprise with unprecedented favour and success!

With Joy & Blessings,
_Grace Cathedral Family_`,

  SHOP_ANNIVERSARY: (name, business) =>
`🌟 *Happy Business Anniversary, Dear ${name}!* 🌟

"The blessing of the LORD makes one rich, and He adds no sorrow with it." — Proverbs 10:22

We celebrate another year of God's faithfulness over *${business || 'your business'}*! May this new year bring even greater growth, loyal customers, and divine opportunities.

With Blessings,
_Grace Cathedral Family_`,

  HOUSE_WARMING: (name) =>
`🏠 *Congratulations on Your New Home, Dear ${name}!* 🏠

"Unless the LORD builds the house, the builders labour in vain." — Psalm 127:1

May your new home be filled with God's peace, joy, and the warmth of His presence. As Joshua declared — _"As for me and my house, we will serve the LORD!"_

With Heartfelt Blessings,
_Grace Cathedral Family_`,

  CUSTOM: (name) =>
`🙏 *Special Blessings to You, Dear ${name}!* 🙏

"May the LORD bless you and keep you, and may His face shine upon you."

We hold you and your family in our prayers, trusting God for His perfect plan in your life!

With Love,
_Grace Cathedral Family_`,
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function cleanPhone(phone) {
  const digits = String(phone || '').replace(/[^0-9]/g, '');
  return digits.length === 10 ? `91${digits}` : digits;
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  try {
    return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch { return dateStr; }
}

function getDayMonth(dateStr) {
  if (!dateStr) return null;
  try {
    const d = new Date(dateStr);
    return { month: d.getMonth(), day: d.getDate() };
  } catch { return null; }
}

/** Returns true if dateStr falls within today → today+7 days */
function isWithinWeek(dateStr) {
  if (!dateStr) return false;
  try {
    const dm = getDayMonth(dateStr);
    if (!dm) return false;
    const today = new Date();
    for (let i = 0; i <= 7; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() + i);
      if (d.getMonth() === dm.month && d.getDate() === dm.day) return true;
    }
    return false;
  } catch { return false; }
}

/** Returns true if dateStr falls within the given month (0-indexed) */
function isInMonth(dateStr, month) {
  if (!dateStr) return false;
  try {
    const dm = getDayMonth(dateStr);
    return dm ? dm.month === month : false;
  } catch { return false; }
}

function getCategoryMeta(id) {
  return WISH_CATEGORIES.find(c => c.id === id) || WISH_CATEGORIES[WISH_CATEGORIES.length - 1];
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function WishCard({ wish, onSend, onCopy, onEdit, onDelete, sentToday }) {
  const cat = getCategoryMeta(wish.category);
  const colors = CATEGORY_COLORS[cat.color];
  const isManual = !!wish.id; // manually created wishes have an id
  const isBusiness = wish.category === 'SHOP_OPENING' || wish.category === 'SHOP_ANNIVERSARY';

  return (
    <div className={`p-4 rounded-2xl border ${colors.bg} ${colors.border} space-y-3 transition-all`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-lg leading-none">{cat.emoji}</span>
          <div>
            <div className="text-xs font-black text-white leading-tight">{wish.recipientName}</div>
            {wish.businessName && (
              <div className="text-[10px] text-cyan-300 font-mono flex items-center gap-1 mt-0.5">
                <Briefcase size={10} />
                {wish.businessName}
              </div>
            )}
            {wish.familyName && (
              <div className="text-[10px] text-slate-400 font-mono">{wish.familyName}</div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${colors.badge}`}>
            {cat.label}
          </span>
          {sentToday && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
              <CheckCircle2 size={9} />
              Sent
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 text-[11px] text-slate-300">
        <span className="flex items-center gap-1 font-mono">
          <Calendar size={11} className={colors.text} />
          {formatDate(wish.eventDate)}
          {wish.recurring && <span className="ml-1 text-[9px] text-indigo-300 font-bold bg-indigo-500/15 px-1.5 py-0.5 rounded-full border border-indigo-500/30">Yearly</span>}
        </span>
        {wish.phone && (
          <span className="flex items-center gap-1 font-mono">
            <Phone size={11} className="text-slate-500" />
            {wish.phone}
          </span>
        )}
      </div>

      {wish.message && (
        <p className="text-[11px] text-slate-300 leading-relaxed line-clamp-2 bg-black/20 px-3 py-2 rounded-xl border border-white/5 font-mono whitespace-pre-line">
          {wish.message}
        </p>
      )}

      <div className="flex items-center gap-2 flex-wrap pt-1">
        {wish.phone ? (
          <button
            type="button"
            onClick={() => onSend(wish)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold rounded-xl shadow-lg shadow-emerald-600/25 transition active:scale-95 cursor-pointer"
          >
            <Send size={12} />
            <span>Send WhatsApp Wish</span>
          </button>
        ) : (
          <span className="text-[10px] text-slate-500 italic">No phone number on file</span>
        )}
        <button
          type="button"
          onClick={() => onCopy(wish)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-bold rounded-xl border border-white/10 transition cursor-pointer"
        >
          <Copy size={11} />
          <span>Copy</span>
        </button>
        {isManual && (
          <>
            <button
              type="button"
              onClick={() => onEdit(wish)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 text-[11px] font-bold rounded-xl border border-white/10 transition cursor-pointer"
            >
              <Edit3 size={11} />
            </button>
            <button
              type="button"
              onClick={() => onDelete(wish.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-rose-900 text-rose-400 text-[11px] font-bold rounded-xl border border-white/10 transition cursor-pointer"
            >
              <Trash2 size={11} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Add/Edit Modal ───────────────────────────────────────────────────────────

function WishModal({ initialData, onSave, onClose }) {
  const [form, setForm] = useState({
    recipientName: '',
    businessName: '',
    phone: '',
    eventDate: '',
    category: 'BIRTHDAY',
    recurring: true,
    message: '',
    ...initialData,
  });

  const isBusiness = form.category === 'SHOP_OPENING' || form.category === 'SHOP_ANNIVERSARY';

  const fillTemplate = () => {
    const templateFn = AUTO_TEMPLATES[form.category] || AUTO_TEMPLATES.CUSTOM;
    const msg = isBusiness
      ? templateFn(form.recipientName || '{Name}', form.businessName || '{Business Name}')
      : templateFn(form.recipientName || '{Name}');
    setForm(f => ({ ...f, message: msg }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.recipientName.trim() || !form.eventDate) return;
    onSave({
      ...form,
      id: initialData?.id || `wish_${Date.now()}`,
      recipientName: form.recipientName.trim(),
      businessName: form.businessName.trim(),
      phone: form.phone.trim(),
      message: form.message.trim(),
      createdAt: initialData?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  };

  const catMeta = getCategoryMeta(form.category);
  const colors = CATEGORY_COLORS[catMeta.color];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-lg bg-slate-900 rounded-3xl border border-white/10 shadow-2xl overflow-hidden">
        <div className={`p-5 border-b border-white/10 flex items-center justify-between ${colors.bg}`}>
          <h3 className="text-sm font-black text-white flex items-center gap-2">
            <span className="text-lg">{catMeta.emoji}</span>
            {initialData?.id ? 'Edit Special Wish' : 'Add Special Wish / Business Milestone'}
          </h3>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white transition cursor-pointer">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Category */}
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-2">Occasion Category *</label>
            <div className="grid grid-cols-3 gap-2">
              {WISH_CATEGORIES.map(cat => {
                const Icon = cat.icon;
                const c = CATEGORY_COLORS[cat.color];
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setForm(f => ({ ...f, category: cat.id }))}
                    className={`flex flex-col items-center gap-1 p-2.5 rounded-xl border text-[10px] font-bold transition cursor-pointer ${
                      form.category === cat.id
                        ? `${c.bg} ${c.border} ${c.text}`
                        : 'bg-black/30 border-white/5 text-slate-400 hover:text-white hover:border-white/15'
                    }`}
                  >
                    <span className="text-sm">{cat.emoji}</span>
                    <span className="text-center leading-tight">{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Recipient & Business Name */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-300">Recipient Name *</label>
              <input
                type="text"
                required
                value={form.recipientName}
                onChange={e => setForm(f => ({ ...f, recipientName: e.target.value }))}
                placeholder="Bro. Samuel Paul"
                className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            {isBusiness && (
              <div>
                <label className="text-xs font-medium text-slate-300">Business / Shop Name</label>
                <input
                  type="text"
                  value={form.businessName}
                  onChange={e => setForm(f => ({ ...f, businessName: e.target.value }))}
                  placeholder="Grace Enterprises"
                  className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            )}
          </div>

          {/* Phone & Event Date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-300">Phone Number</label>
              <input
                type="tel"
                value={form.phone}
                onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                placeholder="9876543210"
                className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-300">Event Date *</label>
              <input
                type="date"
                required
                value={form.eventDate}
                onChange={e => setForm(f => ({ ...f, eventDate: e.target.value }))}
                className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          {/* Recurring toggle */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-black/30 border border-white/5">
            <div>
              <span className="text-xs font-bold text-white">Repeat Yearly</span>
              <p className="text-[10px] text-slate-400">Auto-show this wish every year on the same date</p>
            </div>
            <input
              type="checkbox"
              checked={form.recurring}
              onChange={e => setForm(f => ({ ...f, recurring: e.target.checked }))}
              className="w-4 h-4 accent-cyan-400 cursor-pointer"
            />
          </div>

          {/* Message */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-medium text-slate-300">Blessing Message</label>
              <button
                type="button"
                onClick={fillTemplate}
                className="flex items-center gap-1 text-[11px] text-cyan-400 hover:text-cyan-300 font-bold cursor-pointer"
              >
                <Sparkles size={12} />
                Auto-Fill Template
              </button>
            </div>
            <textarea
              rows={5}
              value={form.message}
              onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
              placeholder="Type your blessing message or click Auto-Fill Template..."
              className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 resize-none leading-relaxed font-mono"
            />
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              className="flex-1 py-2.5 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 text-white text-xs font-bold rounded-xl shadow-lg shadow-cyan-500/20 cursor-pointer transition"
            >
              {initialData?.id ? 'Update Wish' : 'Save Special Wish'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl border border-white/10 cursor-pointer transition"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function SpecialWishesTab() {
  const [families, setFamilies] = useState([]);
  const [customWishes, setCustomWishes] = useState(() => {
    try {
      const saved = localStorage.getItem(VAULT_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  const [sentIds, setSentIds] = useState({});
  const [toast, setToast] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingWish, setEditingWish] = useState(null);
  const [filterMode, setFilterMode] = useState('WEEK'); // 'WEEK' | 'MONTH'
  const [filterMonth, setFilterMonth] = useState(new Date().getMonth());
  const [filterCategory, setFilterCategory] = useState('ALL');

  // Load church members from vault
  useEffect(() => {
    let isMounted = true;
    getVaultData('members', []).then(data => {
      if (isMounted) setFamilies(Array.isArray(data) ? data : []);
    }).catch(e => console.error('[SpecialWishesTab]', e));
    return () => { isMounted = false; };
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  // ── Auto-detected milestones from members DB ──────────────────────────────
  const autoWishes = useMemo(() => {
    const results = [];
    const matchFn = filterMode === 'WEEK'
      ? isWithinWeek
      : (d) => isInMonth(d, filterMonth);

    families.forEach(fam => {
      const allMembers = [
        fam.headMember ? { ...fam.headMember, familyName: fam.familyName } : null,
        ...(fam.members || []).map(m => ({ ...m, familyName: fam.familyName })),
      ].filter(Boolean);

      allMembers.forEach(m => {
        if (m.dob && matchFn(m.dob)) {
          const templateMsg = AUTO_TEMPLATES.BIRTHDAY(m.name || 'Beloved');
          results.push({
            recipientName: m.name || '—',
            familyName: fam.familyName || '—',
            phone: m.phone,
            eventDate: m.dob,
            category: 'BIRTHDAY',
            message: templateMsg,
            source: 'auto',
          });
        }
        if (m.weddingAnniversary && matchFn(m.weddingAnniversary)) {
          const templateMsg = AUTO_TEMPLATES.WEDDING_ANNIVERSARY(m.name || 'Beloved');
          results.push({
            recipientName: m.name || '—',
            familyName: fam.familyName || '—',
            phone: m.phone,
            eventDate: m.weddingAnniversary,
            category: 'WEDDING_ANNIVERSARY',
            message: templateMsg,
            source: 'auto',
          });
        }
      });
    });

    return results.sort((a, b) => {
      const ad = getDayMonth(a.eventDate);
      const bd = getDayMonth(b.eventDate);
      if (!ad || !bd) return 0;
      return ad.month !== bd.month ? ad.month - bd.month : ad.day - bd.day;
    });
  }, [families, filterMode, filterMonth]);

  // ── Custom wishes filtered by recurrence / date ───────────────────────────
  const activeCustomWishes = useMemo(() => {
    const matchFn = filterMode === 'WEEK'
      ? isWithinWeek
      : (d) => isInMonth(d, filterMonth);

    return customWishes.filter(w => {
      if (w.recurring) return matchFn(w.eventDate);
      // One-time: show if event date is today or upcoming within window
      const dm = getDayMonth(w.eventDate);
      if (!dm) return false;
      const eventYear = new Date(w.eventDate).getFullYear();
      const thisYear = new Date().getFullYear();
      return eventYear >= thisYear && matchFn(w.eventDate);
    });
  }, [customWishes, filterMode, filterMonth]);

  // All visible wishes combined
  const allVisible = useMemo(() => {
    const combined = [...autoWishes, ...activeCustomWishes];
    if (filterCategory === 'ALL') return combined;
    return combined.filter(w => w.category === filterCategory);
  }, [autoWishes, activeCustomWishes, filterCategory]);

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleSend = useCallback((wish) => {
    soundFX?.playClickPop?.();
    const phone = cleanPhone(wish.phone);
    if (!phone) return;
    const msg = encodeURIComponent(wish.message || '');
    window.open(`https://wa.me/${phone}?text=${msg}`, '_blank');
    const key = wish.id || `${wish.recipientName}_${wish.category}_${wish.eventDate}`;
    setSentIds(prev => ({ ...prev, [key]: true }));
    showToast(`WhatsApp wish opened for ${wish.recipientName}!`);
  }, []);

  const handleCopy = useCallback((wish) => {
    soundFX?.playClickPop?.();
    navigator.clipboard.writeText(wish.message || '');
    showToast('Message copied to clipboard!');
  }, []);

  const handleSaveWish = (wish) => {
    setCustomWishes(prev => {
      const updated = wish.id && prev.find(w => w.id === wish.id)
        ? prev.map(w => w.id === wish.id ? wish : w)
        : [...prev, wish];
      localStorage.setItem(VAULT_KEY, JSON.stringify(updated));
      return updated;
    });
    setShowModal(false);
    setEditingWish(null);
    showToast(`✓ "${wish.recipientName}" wish saved successfully!`);
  };

  const handleDeleteWish = (id) => {
    setCustomWishes(prev => {
      const updated = prev.filter(w => w.id !== id);
      localStorage.setItem(VAULT_KEY, JSON.stringify(updated));
      return updated;
    });
    showToast('Wish deleted.');
  };

  const handleEdit = (wish) => {
    setEditingWish(wish);
    setShowModal(true);
  };

  const getSentKey = (wish) => wish.id || `${wish.recipientName}_${wish.category}_${wish.eventDate}`;

  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  return (
    <div className="space-y-6 animate-in fade-in pb-8">
      {/* Toast */}
      {toast && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 px-4 py-2.5 rounded-xl shadow-2xl backdrop-blur-md text-xs font-bold flex items-center gap-2">
          <CheckCircle2 size={16} />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <h3 className="text-xl font-black text-white flex items-center gap-2">
            <Gift className="text-purple-400" size={22} />
            Special Wishes & Milestones
            <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 font-mono border border-purple-500/30">
              {allVisible.length} Active
            </span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Auto-detected birthdays & anniversaries from church members, plus custom business milestones and special occasions.
          </p>
        </div>
        <button
          type="button"
          onClick={() => { setEditingWish(null); setShowModal(true); }}
          className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 text-white text-xs font-bold rounded-xl shadow-lg shadow-purple-500/25 cursor-pointer transition shrink-0"
        >
          <Plus size={14} />
          Add Special Wish / Business Milestone
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Week/Month toggle */}
        <div className="flex items-center gap-1 p-1 bg-black/30 rounded-xl border border-white/10">
          <button
            type="button"
            onClick={() => setFilterMode('WEEK')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${filterMode === 'WEEK' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'}`}
          >
            This Week (+7 Days)
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('MONTH')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${filterMode === 'MONTH' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'}`}
          >
            By Month
          </button>
        </div>

        {/* Month picker */}
        {filterMode === 'MONTH' && (
          <select
            value={filterMonth}
            onChange={e => setFilterMonth(Number(e.target.value))}
            className="bg-slate-900 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white font-bold focus:outline-none cursor-pointer"
          >
            {MONTHS.map((m, i) => (
              <option key={i} value={i}>{m}</option>
            ))}
          </select>
        )}

        {/* Category filter */}
        <div className="flex items-center gap-1 p-1 bg-black/30 rounded-xl border border-white/10 flex-wrap">
          <button
            type="button"
            onClick={() => setFilterCategory('ALL')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${filterCategory === 'ALL' ? 'bg-white/20 text-white' : 'text-slate-400 hover:text-white'}`}
          >
            All
          </button>
          {WISH_CATEGORIES.map(cat => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilterCategory(cat.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${filterCategory === cat.id ? 'bg-white/20 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              {cat.emoji} {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Birthdays', cat: 'BIRTHDAY', emoji: '🎂', color: 'amber' },
          { label: 'Anniversaries', cat: 'WEDDING_ANNIVERSARY', emoji: '💑', color: 'rose' },
          { label: 'Business', cat: null, emoji: '🏪', color: 'cyan', custom: true },
          { label: 'Custom', cat: 'CUSTOM', emoji: '🎁', color: 'purple' },
        ].map(s => {
          let count;
          if (s.custom) {
            count = allVisible.filter(w => w.category === 'SHOP_OPENING' || w.category === 'SHOP_ANNIVERSARY').length;
          } else {
            count = s.cat ? allVisible.filter(w => w.category === s.cat).length : allVisible.length;
          }
          const c = CATEGORY_COLORS[s.color];
          return (
            <div key={s.label} className={`p-3 rounded-xl border ${c.bg} ${c.border} flex items-center gap-2`}>
              <span className="text-lg">{s.emoji}</span>
              <div>
                <div className={`text-lg font-black leading-none ${c.text}`}>{count}</div>
                <div className="text-[10px] text-slate-400">{s.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Wish Cards Grid */}
      {allVisible.length === 0 ? (
        <div className="py-16 text-center space-y-3">
          <Gift size={40} className="mx-auto text-slate-600" />
          <p className="text-sm text-slate-400 font-medium">
            {filterMode === 'WEEK'
              ? 'No birthdays, anniversaries, or milestones in the next 7 days.'
              : `No special occasions in ${MONTHS[filterMonth]}.`}
          </p>
          <p className="text-xs text-slate-500">
            Member birthdays and anniversaries are auto-detected from the Members Desk.
            Add custom business milestones using the button above.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {allVisible.map((wish, idx) => (
            <WishCard
              key={wish.id || `auto_${idx}`}
              wish={wish}
              onSend={handleSend}
              onCopy={handleCopy}
              onEdit={handleEdit}
              onDelete={handleDeleteWish}
              sentToday={sentIds[getSentKey(wish)]}
            />
          ))}
        </div>
      )}

      {/* All custom wishes stored (not necessarily in active date window) */}
      {customWishes.length > 0 && activeCustomWishes.length < customWishes.length && (
        <div className="p-4 rounded-2xl bg-black/20 border border-white/5">
          <h4 className="text-xs font-bold text-slate-400 mb-3 flex items-center gap-2">
            <Calendar size={13} />
            All Saved Wishes ({customWishes.length} total — only matching ones shown above)
          </h4>
          <div className="flex flex-wrap gap-2">
            {customWishes.map(w => {
              const cat = getCategoryMeta(w.category);
              return (
                <div key={w.id} className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-800 rounded-xl border border-white/10 text-[11px] text-slate-300">
                  <span>{cat.emoji}</span>
                  <span className="font-bold">{w.recipientName}</span>
                  <span className="text-slate-500">•</span>
                  <span className="text-slate-400 font-mono">{formatDate(w.eventDate)}</span>
                  <button
                    type="button"
                    onClick={() => handleEdit(w)}
                    className="text-cyan-400 hover:text-cyan-300 cursor-pointer ml-1"
                  >
                    <Edit3 size={10} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteWish(w.id)}
                    className="text-rose-400 hover:text-rose-300 cursor-pointer"
                  >
                    <Trash2 size={10} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <WishModal
          initialData={editingWish || {}}
          onSave={handleSaveWish}
          onClose={() => { setShowModal(false); setEditingWish(null); }}
        />
      )}
    </div>
  );
}
