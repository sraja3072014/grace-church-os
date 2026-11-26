// src/components/broadcast/BroadcastCampaignComposer.jsx
// Campaign Composer Modal — manually create Festival Greetings, Special Service notices,
// and Urgent Prayer Requests. Saved to localStorage (graceos_broadcast_campaigns).

import React, { useState } from 'react';
import {
  X, Sparkles, Users, AlertCircle, Calendar, MessageSquare,
  Save, ChevronRight, Info, Bell
} from 'lucide-react';

export const CAMPAIGN_VAULT_KEY = 'graceos_broadcast_campaigns';

export const BROADCAST_TYPES = [
  {
    id: 'FESTIVAL',
    label: 'Festival Greeting',
    icon: Sparkles,
    color: 'amber',
    emoji: '🎉',
    description: 'Christmas, Easter, New Year, Independence Day, and all festive church greetings.',
  },
  {
    id: 'SPECIAL_SERVICE',
    label: 'Special Service Notice',
    icon: Bell,
    color: 'cyan',
    emoji: '📢',
    description: 'Special worship nights, fasting services, healing crusades, and seminars.',
  },
  {
    id: 'URGENT_PRAYER',
    label: 'Urgent Prayer Request',
    icon: AlertCircle,
    color: 'rose',
    emoji: '🚨',
    description: 'Medical emergencies, national crises, and urgent intercessory prayer chains.',
  },
];

const TYPE_COLORS = {
  amber: {
    bg: 'bg-amber-500/15', border: 'border-amber-500/35', text: 'text-amber-300',
    btn: 'bg-amber-500 hover:bg-amber-400 text-slate-950',
  },
  cyan: {
    bg: 'bg-cyan-500/15', border: 'border-cyan-500/35', text: 'text-cyan-300',
    btn: 'bg-cyan-500 hover:bg-cyan-400 text-slate-950',
  },
  rose: {
    bg: 'bg-rose-500/15', border: 'border-rose-500/35', text: 'text-rose-300',
    btn: 'bg-rose-500 hover:bg-rose-400 text-white',
  },
};

const AUDIENCE_OPTIONS = [
  { value: 'ALL_FAMILIES',      label: 'All Church Families' },
  { value: 'AREA_FILTER',       label: 'Area-wise Filter' },
  { value: 'MINISTRY_LEADERS',  label: 'Ministry & Cell Leaders' },
  { value: 'PRAYER_WARRIORS',   label: '24/7 Prayer Warriors' },
];

const STARTER_TEMPLATES = {
  FESTIVAL: (title) =>
`🎉 *${title || 'Festive Greetings from Grace Cathedral!'}* 🎉

Dear {Name},

On behalf of our Senior Pastor and Church Leadership, we extend warm and heartfelt greetings to you and your household!

"The LORD bless you and keep you; the LORD make His face shine upon you and be gracious to you; the LORD turn His face toward you and give you peace." — Numbers 6:24-26

May this season be a time of renewed faith, great joy, and precious family moments for each of you.

📍 *Join us for our Special Service:*
⏰ Date & Time: {Date}
📌 Venue: Grace Cathedral Main Sanctuary

With Love in Christ,
_Senior Pastor & Grace Cathedral Family_`,

  SPECIAL_SERVICE: (title) =>
`📢 *${title || 'Special Church Service Announcement'}* 📢

Dear {Name},

You are warmly invited to our upcoming Special Assembly!

📅 *Event:* {Date}
📍 *Venue:* Grace Cathedral Main Sanctuary
🕐 *Time:* Please confirm timing with pastoral office

Come with your household and expect a mighty move of God!

_"For where two or three gather in My name, there I am with them."_ — Matthew 18:20

With Pastoral Blessings,
_Grace Cathedral Ministry Desk_`,

  URGENT_PRAYER: (title) =>
`🚨 *Urgent Intercessory Prayer Request* 🚨

Dear Beloved {Name},

${title || 'We urgently need your intercessory prayers.'}

Please uphold this need in your personal and family prayer time today. Stand in the gap with our church family as we believe God for a miraculous breakthrough!

_"The prayer of a righteous person is powerful and effective."_ — James 5:16

Please pray and share with other prayer warriors.

With Urgency and Faith,
_Grace Cathedral Intercessory Team_`,
};

export default function BroadcastCampaignComposer({ initialType, initialData, onSave, onClose }) {
  const [form, setForm] = useState({
    type: initialData?.type || initialType || 'FESTIVAL',
    title: initialData?.title || '',
    audience: initialData?.audience || 'ALL_FAMILIES',
    eventDateTime: initialData?.eventDateTime || '',
    messageBody: initialData?.messageBody || '',
  });

  const typeMeta = BROADCAST_TYPES.find(t => t.id === form.type);
  const colors = TYPE_COLORS[typeMeta?.color || 'amber'];

  const fillTemplate = () => {
    const templateFn = STARTER_TEMPLATES[form.type] || STARTER_TEMPLATES.FESTIVAL;
    setForm(f => ({ ...f, messageBody: templateFn(f.title) }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.messageBody.trim()) return;
    const campaign = {
      id: initialData?.id || `campaign_${Date.now()}`,
      ...form,
      title: form.title.trim(),
      messageBody: form.messageBody.trim(),
      createdAt: initialData?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      dispatchCount: initialData?.dispatchCount || 0,
    };
    onSave(campaign);
  };

  const isUrgent = form.type === 'URGENT_PRAYER';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-2xl bg-slate-900 rounded-3xl border border-white/10 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className={`p-5 border-b border-white/10 flex items-center justify-between ${colors.bg}`}>
          <div>
            <h3 className="text-sm font-black text-white flex items-center gap-2">
              <span className="text-lg">{typeMeta?.emoji}</span>
              Create Broadcast Campaign
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">{typeMeta?.description}</p>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white transition cursor-pointer">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5 max-h-[85vh] overflow-y-auto">
          {/* Broadcast Type */}
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-2">Broadcast Type *</label>
            <div className="grid grid-cols-3 gap-2">
              {BROADCAST_TYPES.map(t => {
                const Icon = t.icon;
                const c = TYPE_COLORS[t.color];
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setForm(f => ({ ...f, type: t.id }))}
                    className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-[11px] font-bold transition cursor-pointer text-center ${
                      form.type === t.id
                        ? `${c.bg} ${c.border} ${c.text}`
                        : 'bg-black/30 border-white/5 text-slate-400 hover:text-white hover:border-white/15'
                    }`}
                  >
                    <span className="text-base">{t.emoji}</span>
                    <span className="leading-tight">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="text-xs font-bold text-slate-300">Campaign Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              placeholder={
                form.type === 'FESTIVAL' ? 'e.g., Christmas Midnight Service 2026' :
                form.type === 'SPECIAL_SERVICE' ? 'e.g., Annual Church Healing Convention' :
                'e.g., Urgent Prayer for Bro. Samuel Recovery'
              }
              className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          {/* Audience + DateTime row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-300 flex items-center gap-1">
                <Users size={12} className="text-slate-500" />
                Target Audience
              </label>
              <select
                value={form.audience}
                onChange={e => setForm(f => ({ ...f, audience: e.target.value }))}
                className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none cursor-pointer"
              >
                {AUDIENCE_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-300 flex items-center gap-1">
                <Calendar size={12} className="text-slate-500" />
                Event Date & Time
                {!isUrgent && <span className="text-rose-400 text-[10px]">*</span>}
                {isUrgent && <span className="text-slate-500 text-[10px] ml-1">(optional)</span>}
              </label>
              <input
                type="datetime-local"
                required={!isUrgent}
                value={form.eventDateTime}
                onChange={e => setForm(f => ({ ...f, eventDateTime: e.target.value }))}
                className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          {/* Message Body */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-1">
                <MessageSquare size={12} className="text-slate-500" />
                Message Body *
              </label>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-slate-500">Variables: <code className="text-cyan-400">{'{Name}'}</code> <code className="text-cyan-400">{'{ChurchName}'}</code> <code className="text-cyan-400">{'{Date}'}</code></span>
                <button
                  type="button"
                  onClick={fillTemplate}
                  className="flex items-center gap-1 text-[11px] text-cyan-400 hover:text-cyan-300 font-bold cursor-pointer"
                >
                  <Sparkles size={11} />
                  Template
                </button>
              </div>
            </div>
            <textarea
              required
              rows={8}
              value={form.messageBody}
              onChange={e => setForm(f => ({ ...f, messageBody: e.target.value }))}
              placeholder="Type your broadcast message here, or click Template to auto-fill..."
              className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-3 text-xs text-white focus:outline-none focus:border-cyan-400 resize-none leading-relaxed font-mono"
            />
            <p className="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
              <Info size={11} />
              Supports *bold* text, emojis, and {'{'}<span className="text-cyan-400">Name</span>{'}'} variable substitution.
            </p>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              className="flex-1 py-2.5 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 text-white text-xs font-bold rounded-xl shadow-lg shadow-cyan-500/20 cursor-pointer transition flex items-center justify-center gap-2"
            >
              <Save size={14} />
              Save Campaign
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl border border-white/10 cursor-pointer transition"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
