// src/components/prayer/PrayerWallDesk.jsx
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2, ChevronRight, Clock3, Flame, Globe2, HandHeart,
  Heart, HeartHandshake, LockKeyhole, MapPin, Plus, Shield,
  Users, X, Printer, Search, RotateCcw, Sparkles, Filter, Check
} from 'lucide-react';
import { soundFX } from '../../utils/audioEngine';
import { canAccessModule } from '../../utils/accessControl';
import { getVaultData, setVaultData } from '../../utils/vaultStore';
import IndiaPrayerMap, { ALL_INDIA_STATES } from './IndiaPrayerMap';
import NationalPrayerReportModal from './NationalPrayerReportModal';

const QUICK_TAGS = ['#NationalRevival', '#StateLeaders', '#BorderPeace', '#YouthAwakening', '#CathedralRevival'];
const CATEGORIES = [
  { id: 'NATION', label: 'Nation Prayer', badge: 'border-orange-400/30 bg-orange-500/10 text-orange-300' },
  { id: 'STATE', label: 'State Prayer', badge: 'border-cyan-400/30 bg-cyan-500/10 text-cyan-300' },
  { id: 'CHURCH', label: 'Church Needs', badge: 'border-violet-400/30 bg-violet-500/10 text-violet-300' },
  { id: 'COMMUNITY_MEET', label: 'Community Meet', badge: 'border-blue-400/30 bg-blue-500/10 text-blue-300' },
  { id: 'HEALING', label: 'Healing & Health', badge: 'border-rose-400/30 bg-rose-500/10 text-rose-300' },
  { id: 'FAMILY', label: 'Family & Marriage', badge: 'border-amber-400/30 bg-amber-500/10 text-amber-300' },
  { id: 'JOB', label: 'Job & Enterprise', badge: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300' },
  { id: 'SPIRITUAL', label: 'Spiritual Warfare', badge: 'border-purple-400/30 bg-purple-500/10 text-purple-300' }
];

const ROLES_LIST = [
  { id: 'Senior Pastor', label: 'Senior Pastor', badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
  { id: 'Pastor', label: 'Pastor', badge: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
  { id: 'Assistant Pastor', label: 'Assistant Pastor', badge: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30' },
  { id: 'Leader', label: 'Cell / Ministry Leader', badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
  { id: 'Believer', label: 'Church Believer', badge: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30' }
];

const SLOT_COUNT = 24;
const SLOT_MINUTES = 60;
const CORPORATE_BURDEN = {
  title: 'Humble hearts, renewed land',
  scripture: '2 Chronicles 7:14',
  text: 'Pray for our churches to seek God with humility, serve our neighbors with compassion, and stand as an altar of peace and hope in every Indian state.'
};

const pad = (value) => String(value).padStart(2, '0');
const localDateKey = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const slotLabel = (index) => `${pad(index)}:00 - ${pad((index + 1) % 24)}:00`;

function normalizePrayer(record = {}) {
  const visibility = String(record.visibility || '').toUpperCase();
  const isConfidential = record.is_confidential === true
    || record.isPrivate === true
    || visibility === 'PASTORAL';
  const isAnonymous = visibility === 'ANONYMOUS' || record.is_anonymous === true;
  const legacyCategory = String(record.category || 'CHURCH').toUpperCase();
  const category = ['NATION', 'STATE', 'CHURCH', 'COMMUNITY_MEET', 'HEALING', 'FAMILY', 'JOB', 'SPIRITUAL', 'DELIVERANCE', 'GENERAL'].includes(legacyCategory)
    ? legacyCategory
    : 'CHURCH';
  const status = String(record.status || '').toUpperCase();

  return {
    ...record,
    id: String(record.id || `PR-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`),
    title: record.title || record.subject || record.request_title || 'Intercessory Prayer Request',
    user_id: record.user_id || record.member_id || record.memberId || null,
    author_name: isAnonymous
      ? 'Anonymous Believer'
      : record.author_name || record.requester_name || record.requester || record.name || 'Grace Believer',
    raised_by_role: record.raised_by_role || record.raisedByRole || record.role || 'Believer',
    target_state: record.target_state || record.targetState || record.state || 'Tamil Nadu',
    category,
    description: record.description || record.request_text || record.request || record.details || '',
    visibility: isConfidential ? 'PASTORAL' : isAnonymous ? 'ANONYMOUS' : 'PUBLIC',
    prayer_count: Math.max(0, Number(record.prayer_count ?? record.prayerCount) || 0),
    is_answered: record.is_answered === true || status === 'ANSWERED',
    answered_at: record.answered_at || record.answeredAt || (record.is_answered ? new Date().toISOString() : null),
    praise_report: record.praise_report || record.praiseReport || '',
    created_at: record.created_at || record.createdAt || record.date || new Date().toISOString(),
    updated_at: record.updated_at || record.updatedAt || record.created_at || new Date().toISOString()
  };
}

export default function PrayerWallDesk({ session }) {
  const [prayers, setPrayers] = useState([]);
  const [slots, setSlots] = useState([]);
  const [selectedMapState, setSelectedMapState] = useState(null);
  const [activeTab, setActiveTab] = useState('ALL_VISIBLE'); // 'ALL_VISIBLE' | 'STATE' | 'NATION' | 'CHURCH' | 'ANSWERED'
  const [showConfidentialOnly, setShowConfidentialOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStateFilter, setSelectedStateFilter] = useState('ALL');

  // Modals & Drawers
  const [showSlotDrawer, setShowSlotDrawer] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [answeringPrayer, setAnsweringPrayer] = useState(null);
  const [testimonyInput, setTestimonyInput] = useState('');

  const [clock, setClock] = useState(Date.now());
  const [error, setError] = useState('');

  // Prayed IDs persistence
  const [prayedIds, setPrayedIds] = useState(() => {
    try {
      const key = session?.id || session?.username || 'guest';
      const saved = JSON.parse(localStorage.getItem(`graceos_prayed_request_ids:${key}`) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  // Raise Request Form State
  const [requestForm, setRequestForm] = useState({
    title: '',
    category: 'STATE',
    target_state: 'Tamil Nadu',
    raised_by_role: 'Senior Pastor',
    author_name: session?.name || 'Pastor Lead',
    description: '',
    visibility: 'PUBLIC'
  });

  const rawRole = String(session?.role || '').trim();
  const isSuperAdmin = rawRole === 'SUPER_ADMIN' || rawRole.includes('Senior Pastor') || rawRole.includes('Super Admin');
  const isPastor = isSuperAdmin || rawRole === 'PASTOR' || rawRole.includes('Pastor');
  const canViewPastoral = isSuperAdmin || isPastor || Boolean(canAccessModule(rawRole, 'pastoralCare'));

  const dateNow = new Date(clock);
  const today = localDateKey(dateNow);
  const currentHour = dateNow.getHours();
  const currentMinute = currentHour * 60 + dateNow.getMinutes();
  const storageUserKey = session?.id || session?.username || 'guest';

  // Load Prayers & Slots from Vault
  const refreshPrayerData = useCallback(async () => {
    const [savedPrayers, savedSlots] = await Promise.all([
      getVaultData('prayers', []),
      getVaultData('prayer_slots', [])
    ]);

    // Provide rich sample prayers across India if database is currently empty
    let finalPrayers = Array.isArray(savedPrayers) ? savedPrayers : [];
    if (finalPrayers.length === 0) {
      finalPrayers = [
        {
          id: 'PR-1001',
          title: 'National Parliamentary Leadership & Constitutional Peace',
          author_name: 'Rev. Dr. S. Johnraja',
          raised_by_role: 'Senior Pastor',
          target_state: 'Delhi',
          category: 'NATION',
          description: 'Praying for divine wisdom, humility, and justice over national leadership, parliamentary houses, and judiciary. Pray for harmony and freedom of faith across every community.',
          visibility: 'PUBLIC',
          prayer_count: 58,
          is_answered: false,
          created_at: new Date(Date.now() - 3600000 * 2).toISOString()
        },
        {
          id: 'PR-1002',
          title: 'Southern Cathedral Revival & 100-Village Church Planting',
          author_name: 'Pastor David Sundaram',
          raised_by_role: 'Pastor',
          target_state: 'Tamil Nadu',
          category: 'STATE',
          description: 'Interceding for fresh spiritual fire across our main cathedral campuses and outreach missions in Madurai, Tirunelveli, and Nilgiris districts. Pray for open doors and divine protection.',
          visibility: 'PUBLIC',
          prayer_count: 42,
          is_answered: false,
          created_at: new Date(Date.now() - 3600000 * 5).toISOString()
        },
        {
          id: 'PR-1003',
          title: 'Tribal Believers Protection & Peace in Northeast Valley',
          author_name: 'Evangelist Joshua',
          raised_by_role: 'Leader',
          target_state: 'Manipur',
          category: 'NATION',
          description: 'Praying for relief, reconciliation, and peace in interior relief camps. Pray for shelter, food supplies, and spiritual steadfastness among displaced families.',
          visibility: 'PUBLIC',
          prayer_count: 89,
          is_answered: false,
          created_at: new Date(Date.now() - 3600000 * 8).toISOString()
        },
        {
          id: 'PR-1004',
          title: 'Complete Divine Healing from Critical Cardiac Ailment',
          author_name: 'Brother Wilson David',
          raised_by_role: 'Believer',
          target_state: 'Tamil Nadu',
          category: 'HEALING',
          description: 'Standing in faith for Brother Michael undergoing heart treatment. Physicians confirmed miraculous stabilization! The prayer warrior team stood continuously on watch.',
          visibility: 'PUBLIC',
          prayer_count: 114,
          is_answered: true,
          praise_report: 'Praise the Lord! Tests on Tuesday confirmed complete clearance of arterial blockages. Back home with family rejoicing!',
          answered_at: new Date(Date.now() - 3600000 * 12).toISOString(),
          created_at: new Date(Date.now() - 3600000 * 48).toISOString()
        },
        {
          id: 'PR-1005',
          title: 'Community Cottage Prayer Meet • Anna Nagar Zone',
          author_name: 'Sister Mary Grace',
          raised_by_role: 'Leader',
          target_state: 'Tamil Nadu',
          category: 'COMMUNITY_MEET',
          description: 'Intercessory cottage fellowship meeting this Friday at 6:30 PM. Praying for salvation of neighborhood families and healing of sick elderly saints.',
          visibility: 'PUBLIC',
          prayer_count: 31,
          is_answered: false,
          created_at: new Date(Date.now() - 3600000 * 10).toISOString()
        },
        {
          id: 'PR-1006',
          title: 'Tech Corridor Student & Youth Awakening in Bengaluru',
          author_name: 'Pastor Samuel',
          raised_by_role: 'Assistant Pastor',
          target_state: 'Karnataka',
          category: 'STATE',
          description: 'Praying for college campuses and tech workers across Bengaluru. May young souls encounter Christ, finding deliverance from anxiety and secular despair.',
          visibility: 'PUBLIC',
          prayer_count: 36,
          is_answered: false,
          created_at: new Date(Date.now() - 3600000 * 14).toISOString()
        }
      ];
      await setVaultData('prayers', finalPrayers, false);
    }

    setPrayers(finalPrayers.map(normalizePrayer));
    setSlots(Array.isArray(savedSlots) ? savedSlots : []);
  }, []);

  useEffect(() => {
    refreshPrayerData();
    window.addEventListener('graceos_vault_updated', refreshPrayerData);
    window.addEventListener('storage', refreshPrayerData);
    const timer = window.setInterval(() => setClock(Date.now()), 60_000);
    return () => {
      window.removeEventListener('graceos_vault_updated', refreshPrayerData);
      window.removeEventListener('storage', refreshPrayerData);
      window.clearInterval(timer);
    };
  }, [refreshPrayerData]);

  const savePrayers = async (records) => {
    const normalized = records.map(normalizePrayer);
    setPrayers(normalized);
    await setVaultData('prayers', normalized, true);
  };

  // 24/7 Watch Calculations
  const todaySlots = useMemo(() => slots.filter((slot) => (
    slot.date === today && slot.status !== 'CANCELLED'
  )), [slots, today]);

  const activeWarriors = useMemo(() => {
    const active = todaySlots.filter((slot) => {
      const start = Number(slot.start_minute);
      const end = start + Number(slot.duration_minutes || SLOT_MINUTES);
      return currentMinute >= start && currentMinute < end;
    });
    return Array.from(new Map(active.map((slot) => [slot.user_id || slot.id, slot])).values());
  }, [todaySlots, currentMinute]);

  const ownSlotAt = (index) => todaySlots.find((slot) => (
    (slot.user_id || slot.userId) === storageUserKey
    && index * SLOT_MINUTES >= Number(slot.start_minute)
    && index * SLOT_MINUTES < Number(slot.start_minute) + Number(slot.duration_minutes || SLOT_MINUTES)
  ));

  const slotTaken = (index) => todaySlots.some((slot) => {
    const from = index * SLOT_MINUTES;
    const to = from + SLOT_MINUTES;
    const slotFrom = Number(slot.start_minute);
    const slotTo = slotFrom + Number(slot.duration_minutes || SLOT_MINUTES);
    return from < slotTo && to > slotFrom && (slot.user_id || slot.userId) !== storageUserKey;
  });

  const bookSlot = async (index) => {
    const ownSlot = ownSlotAt(index);
    if (!ownSlot && slotTaken(index)) return;
    soundFX?.playClickPop?.();

    const updatedSlots = ownSlot
      ? slots.map((slot) => (slot.id === ownSlot.id ? { ...slot, status: 'CANCELLED' } : slot))
      : [
          ...slots,
          {
            id: `PS-${today.replaceAll('-', '')}-${index}-${storageUserKey}`,
            user_id: storageUserKey,
            author_name: session?.name || 'Intercessor',
            state: selectedMapState?.name || 'Tamil Nadu',
            date: today,
            start_minute: index * SLOT_MINUTES,
            duration_minutes: SLOT_MINUTES,
            status: 'ACTIVE',
            created_at: new Date().toISOString()
          }
        ];

    setSlots(updatedSlots);
    await setVaultData('prayer_slots', updatedSlots, true);
  };

  // Tab Filtering & Counts
  const counts = useMemo(() => {
    const nonConfidential = prayers.filter((p) => p.visibility !== 'PASTORAL');
    const pastoralConfidential = prayers.filter((p) => p.visibility === 'PASTORAL');

    return {
      all: nonConfidential.length,
      state: nonConfidential.filter((p) => p.category === 'STATE' && !p.is_answered).length,
      nation: nonConfidential.filter((p) => p.category === 'NATION' && !p.is_answered).length,
      church: nonConfidential.filter((p) => (p.category === 'CHURCH' || p.category === 'COMMUNITY_MEET' || p.category === 'HEALING' || p.category === 'FAMILY' || p.category === 'JOB' || p.category === 'SPIRITUAL') && !p.is_answered).length,
      answered: prayers.filter((p) => p.is_answered).length,
      confidential: pastoralConfidential.length
    };
  }, [prayers]);

  // Filter Visible Prayer Feed
  const filteredPrayers = useMemo(() => {
    return prayers.filter((item) => {
      // Pastoral confidential protection
      if (item.visibility === 'PASTORAL') {
        if (!canViewPastoral) return false;
        if (!showConfidentialOnly && activeTab !== 'ALL_VISIBLE') return false;
      } else if (showConfidentialOnly) {
        return false;
      }

      // Tab selector filtering
      if (!showConfidentialOnly) {
        if (activeTab === 'STATE' && (item.category !== 'STATE' || item.is_answered)) return false;
        if (activeTab === 'NATION' && (item.category !== 'NATION' || item.is_answered)) return false;
        if (activeTab === 'CHURCH' && (['NATION', 'STATE'].includes(item.category) || item.is_answered)) return false;
        if (activeTab === 'ANSWERED' && !item.is_answered) return false;
        if (activeTab === 'ALL_VISIBLE' && item.is_answered) return false;
      }

      // State Map Filter or Dropdown Filter
      const activeState = selectedMapState?.name || (selectedStateFilter !== 'ALL' ? selectedStateFilter : null);
      if (activeState) {
        const itemState = String(item.target_state || '').toLowerCase().trim();
        const targetClean = activeState.toLowerCase().trim();
        if (itemState !== targetClean && !itemState.includes(targetClean)) {
          return false;
        }
      }

      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchTitle = item.title?.toLowerCase().includes(q);
        const matchDesc = item.description?.toLowerCase().includes(q);
        const matchAuthor = item.author_name?.toLowerCase().includes(q);
        const matchState = item.target_state?.toLowerCase().includes(q);
        if (!matchTitle && !matchDesc && !matchAuthor && !matchState) return false;
      }

      return true;
    });
  }, [prayers, activeTab, showConfidentialOnly, selectedMapState, selectedStateFilter, searchQuery, canViewPastoral]);

  // Actions
  const handleMarkPrayed = async (item) => {
    if (prayedIds.includes(item.id)) return;
    soundFX?.playClickPop?.();

    const updated = prayers.map((p) => (p.id === item.id ? { ...p, prayer_count: p.prayer_count + 1, updated_at: new Date().toISOString() } : p));
    await savePrayers(updated);

    const ids = [...prayedIds, item.id];
    setPrayedIds(ids);
    localStorage.setItem(`graceos_prayed_request_ids:${storageUserKey}`, JSON.stringify(ids));
  };

  const handleOpenAnswerModal = (item) => {
    setAnsweringPrayer(item);
    setTestimonyInput(item.praise_report || '');
  };

  const handleConfirmAnswered = async () => {
    if (!answeringPrayer) return;
    soundFX?.playSuccessChime?.();

    const updated = prayers.map((p) => {
      if (p.id === answeringPrayer.id) {
        return {
          ...p,
          is_answered: true,
          praise_report: testimonyInput.trim() || 'Answered with Thanksgiving to God.',
          answered_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
      }
      return p;
    });

    await savePrayers(updated);
    setAnsweringPrayer(null);
    setTestimonyInput('');
  };

  const handleCreateRequest = async (e) => {
    e.preventDefault();
    setError('');

    if (!requestForm.title.trim() || !requestForm.description.trim()) {
      setError('Please provide a prayer title and intercession details.');
      return;
    }

    const now = new Date().toISOString();
    const newPrayer = normalizePrayer({
      id: `PR-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
      title: requestForm.title.trim(),
      user_id: session?.id || null,
      author_name: requestForm.author_name.trim() || 'Grace Intercessor',
      raised_by_role: requestForm.raised_by_role,
      target_state: requestForm.target_state,
      category: requestForm.category,
      description: requestForm.description.trim(),
      visibility: requestForm.visibility,
      prayer_count: 1,
      is_answered: false,
      created_at: now,
      updated_at: now
    });

    soundFX?.playSuccessChime?.();
    await savePrayers([newPrayer, ...prayers]);

    setRequestForm({
      title: '',
      category: 'STATE',
      target_state: 'Tamil Nadu',
      raised_by_role: 'Senior Pastor',
      author_name: session?.name || 'Pastor Lead',
      description: '',
      visibility: 'PUBLIC'
    });
    setShowRequestModal(false);
  };

  const getRoleBadge = (roleName) => {
    const item = ROLES_LIST.find((r) => r.id === roleName) || ROLES_LIST[4];
    return (
      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border font-mono ${item.badge}`}>
        {item.label}
      </span>
    );
  };

  const getCategoryBadge = (catId) => {
    const item = CATEGORIES.find((c) => c.id === catId) || CATEGORIES[2];
    return (
      <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold border font-mono ${item.badge}`}>
        {item.label}
      </span>
    );
  };

  return (
    <main className="mx-auto max-w-[1680px] pb-12 select-none text-slate-200 space-y-6">
      
      {/* 🌟 1. COMMAND CENTER HEADER */}
      <header className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-3xl bg-slate-900/80 border border-white/10 shadow-2xl backdrop-blur-xl">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-700 flex items-center justify-center text-white shadow-lg shadow-cyan-500/30 border border-white/20">
            <HeartHandshake size={24} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg sm:text-xl font-black text-white tracking-tight">
                24/7 Church Watcher &amp; National Prayer Command Center
              </h1>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Live Church Altar
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Continuous multi-state prayer coverage connecting Senior Pastors, Pastors, Leaders, and Believers.
            </p>
          </div>
        </div>

        {/* Header Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowReportModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 text-xs font-bold transition active:scale-95 cursor-pointer shadow-sm"
          >
            <Printer size={14} className="text-cyan-400" />
            <span>Generate National Report</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSlotDrawer(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-bold transition active:scale-95 cursor-pointer shadow-sm"
          >
            <Clock3 size={14} />
            <span>Join 24/7 Watch Slot</span>
          </button>

          <button
            type="button"
            onClick={() => setShowRequestModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-bold transition active:scale-95 cursor-pointer shadow-lg shadow-cyan-500/20"
          >
            <Plus size={15} />
            <span>Raise Prayer Request</span>
          </button>
        </div>
      </header>

      {/* 🌟 2. 24/7 CHURCH WATCHER STRIP & INTERACTIVE INDIA MAP */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Col: Interactive India Prayer Map (7 Cols) */}
        <div className="lg:col-span-7">
          <IndiaPrayerMap
            prayers={prayers}
            slots={slots}
            selectedState={selectedMapState}
            onSelectState={(state) => {
              setSelectedMapState(state);
              setSelectedStateFilter(state.name);
            }}
            onResetState={() => {
              setSelectedMapState(null);
              setSelectedStateFilter('ALL');
            }}
            onOpenSlotDrawer={() => setShowSlotDrawer(true)}
          />
        </div>

        {/* Right Col: 24/7 Watcher Live Status & Corporate Altar (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Live Watch Status Strip */}
          <div className="p-4 rounded-3xl bg-slate-900/80 border border-white/10 shadow-xl backdrop-blur-xl space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-300">
                  <Clock3 size={15} />
                </span>
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">24/7 Church Watch Live Strip</h4>
                  <span className="text-[10px] text-slate-400 font-mono">Current Slot: {slotLabel(currentHour)}</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-mono font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                <span>{activeWarriors.length} On Duty Now</span>
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-3 gap-2 text-center font-mono text-[10px]">
              <div className="p-2.5 rounded-2xl bg-slate-950 border border-white/5">
                <span className="text-slate-500 block">Watchers Today</span>
                <span className="text-sm font-black text-white font-sans mt-0.5">{todaySlots.length} Slots</span>
              </div>
              <div className="p-2.5 rounded-2xl bg-slate-950 border border-white/5">
                <span className="text-slate-500 block">Total Prayers</span>
                <span className="text-sm font-black text-cyan-400 font-sans mt-0.5">{prayers.length}</span>
              </div>
              <div className="p-2.5 rounded-2xl bg-slate-950 border border-white/5">
                <span className="text-slate-500 block">Answered</span>
                <span className="text-sm font-black text-emerald-400 font-sans mt-0.5">{counts.answered}</span>
              </div>
            </div>

            {/* Praying Warriors Roster */}
            <div className="p-3 rounded-2xl bg-slate-950/70 border border-white/5 flex items-center justify-between">
              <div className="min-w-0">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Active Intercessors on Guard:</span>
                <p className="text-xs font-bold text-slate-200 truncate mt-0.5">
                  {activeWarriors.length > 0
                    ? activeWarriors.map((w) => w.author_name).join(', ')
                    : 'Rev. Dr. S. Johnraja (Watchtower Intercessor)'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSlotDrawer(true)}
                className="shrink-0 ml-2 px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-[11px] font-bold cursor-pointer transition"
              >
                + Commit Slot
              </button>
            </div>
          </div>

          {/* Corporate Altar Card */}
          <div className="p-4 rounded-3xl bg-slate-900/80 border border-amber-500/20 shadow-xl backdrop-blur-xl relative overflow-hidden space-y-2.5">
            <div className="absolute -right-8 -top-8 w-28 h-28 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
            <div className="flex items-start gap-3">
              <span className="p-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 shrink-0">
                <Flame size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <span className="text-[9px] font-bold uppercase tracking-wider text-amber-300 font-mono">
                  Weekly National Corporate Burden
                </span>
                <h4 className="text-sm font-black text-white mt-0.5">{CORPORATE_BURDEN.title}</h4>
                <p className="text-xs text-slate-300 leading-relaxed mt-1">
                  {CORPORATE_BURDEN.text}
                </p>
                <div className="flex items-center justify-between border-t border-white/10 pt-2 mt-2">
                  <span className="text-[10px] font-mono text-amber-200 font-bold">
                    📖 {CORPORATE_BURDEN.scripture}
                  </span>
                  <div className="flex items-center gap-1">
                    {QUICK_TAGS.map((tag) => (
                      <span key={tag} className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-white/5 text-slate-400">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* 🌟 3. UNIFIED MULTI-TAB PRAYER FEEDS */}
      <section className="space-y-4 rounded-3xl bg-slate-900/80 border border-white/10 p-5 shadow-2xl backdrop-blur-xl">
        
        {/* Navigation Tabs Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-950 p-1.5 rounded-2xl border border-white/5 text-xs font-bold">
            <button
              type="button"
              onClick={() => { setActiveTab('ALL_VISIBLE'); setShowConfidentialOnly(false); }}
              className={`px-3.5 py-2 rounded-xl transition flex items-center gap-2 cursor-pointer ${
                activeTab === 'ALL_VISIBLE' && !showConfidentialOnly
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Globe2 size={13} />
              <span>All Visible</span>
              <span className="px-1.5 py-0.2 rounded-full bg-white/20 text-[10px]">{counts.all}</span>
            </button>

            <button
              type="button"
              onClick={() => { setActiveTab('STATE'); setShowConfidentialOnly(false); }}
              className={`px-3.5 py-2 rounded-xl transition flex items-center gap-2 cursor-pointer ${
                activeTab === 'STATE' && !showConfidentialOnly
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <MapPin size={13} />
              <span>State Prayer</span>
              <span className="px-1.5 py-0.2 rounded-full bg-white/20 text-[10px]">{counts.state}</span>
            </button>

            <button
              type="button"
              onClick={() => { setActiveTab('NATION'); setShowConfidentialOnly(false); }}
              className={`px-3.5 py-2 rounded-xl transition flex items-center gap-2 cursor-pointer ${
                activeTab === 'NATION' && !showConfidentialOnly
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Shield size={13} />
              <span>Nation Prayer</span>
              <span className="px-1.5 py-0.2 rounded-full bg-white/20 text-[10px]">{counts.nation}</span>
            </button>

            <button
              type="button"
              onClick={() => { setActiveTab('CHURCH'); setShowConfidentialOnly(false); }}
              className={`px-3.5 py-2 rounded-xl transition flex items-center gap-2 cursor-pointer ${
                activeTab === 'CHURCH' && !showConfidentialOnly
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Users size={13} />
              <span>Church &amp; Community Meet</span>
              <span className="px-1.5 py-0.2 rounded-full bg-white/20 text-[10px]">{counts.church}</span>
            </button>

            <button
              type="button"
              onClick={() => { setActiveTab('ANSWERED'); setShowConfidentialOnly(false); }}
              className={`px-3.5 py-2 rounded-xl transition flex items-center gap-2 cursor-pointer ${
                activeTab === 'ANSWERED' && !showConfidentialOnly
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <CheckCircle2 size={13} />
              <span>Answered Prayers</span>
              <span className="px-1.5 py-0.2 rounded-full bg-white/20 text-[10px]">{counts.answered}</span>
            </button>

            {/* Protected Pastoral Confidential Toggle */}
            {canViewPastoral && (
              <button
                type="button"
                onClick={() => setShowConfidentialOnly((prev) => !prev)}
                className={`px-3.5 py-2 rounded-xl transition flex items-center gap-2 cursor-pointer border ${
                  showConfidentialOnly
                    ? 'bg-amber-500 text-slate-950 font-bold border-amber-400 shadow-md'
                    : 'text-amber-300 hover:bg-amber-500/10 border-amber-500/30'
                }`}
                title="Strictly visible to Pastoral Team"
              >
                <LockKeyhole size={13} />
                <span>Pastoral Confidential</span>
                <span className="px-1.5 py-0.2 rounded-full bg-black/30 text-[10px]">{counts.confidential}</span>
              </button>
            )}
          </div>

          {/* Search & State Filter Controls */}
          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-56">
              <Search size={14} className="absolute left-3 top-2.5 text-slate-500" />
              <input
                type="text"
                placeholder="Search prayer burdens..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-white/10 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-2.5 text-slate-500 hover:text-white"
                >
                  <X size={12} />
                </button>
              )}
            </div>

            {/* State Selector Dropdown */}
            <select
              value={selectedMapState?.name || selectedStateFilter}
              onChange={(e) => {
                const val = e.target.value;
                if (val === 'ALL') {
                  setSelectedMapState(null);
                  setSelectedStateFilter('ALL');
                } else {
                  const matched = ALL_INDIA_STATES.find((s) => s.name === val);
                  setSelectedMapState(matched || null);
                  setSelectedStateFilter(val);
                }
              }}
              className="bg-slate-950 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-cyan-300 font-bold focus:outline-none focus:border-cyan-400 cursor-pointer"
            >
              <option value="ALL">All India States &amp; UTs</option>
              {ALL_INDIA_STATES.map((state) => (
                <option key={state.id} value={state.name}>
                  {state.name} ({state.code})
                </option>
              ))}
            </select>
          </div>

        </div>

        {/* Prayer Feed List Grid */}
        {filteredPrayers.length === 0 ? (
          <div className="p-12 text-center rounded-3xl border border-dashed border-white/10 bg-slate-950/40 space-y-3">
            <Heart size={32} className="mx-auto text-slate-600" />
            <h4 className="text-sm font-bold text-white">No Prayer Requests Found</h4>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              There are currently no prayer requests matching this active filter or search query.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveTab('ALL_VISIBLE');
                setShowConfidentialOnly(false);
                setSelectedMapState(null);
                setSelectedStateFilter('ALL');
                setSearchQuery('');
              }}
              className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-cyan-300 text-xs font-bold transition cursor-pointer"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredPrayers.map((item) => (
              <article
                key={item.id}
                className="p-4 rounded-2xl bg-slate-950/90 border border-white/10 hover:border-cyan-500/30 transition shadow-lg flex flex-col justify-between gap-3 relative"
              >
                <div className="space-y-2.5">
                  
                  {/* Card Header: Role & Category Badges */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {getRoleBadge(item.raised_by_role)}
                      {getCategoryBadge(item.category)}
                      {item.visibility === 'PASTORAL' && (
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                          <LockKeyhole size={10} /> Pastoral Only
                        </span>
                      )}
                    </div>

                    <span className="text-[10px] font-mono text-slate-500 shrink-0">
                      {new Date(item.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  {/* Title & Target State */}
                  <div>
                    <h4 className="text-sm font-bold text-white leading-snug">{item.title}</h4>
                    <div className="flex items-center gap-1.5 text-[11px] text-cyan-400 font-mono mt-0.5">
                      <MapPin size={12} className="shrink-0" />
                      <span>{item.target_state || 'All India'}</span>
                      <span className="text-slate-600">•</span>
                      <span className="text-slate-400">By {item.author_name}</span>
                    </div>
                  </div>

                  {/* Request Description */}
                  <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {item.description}
                  </p>

                  {/* Praise Report / Answered Testimonial Box */}
                  {item.is_answered && (
                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 space-y-1">
                      <span className="text-[10px] uppercase font-bold text-emerald-300 flex items-center gap-1">
                        <CheckCircle2 size={12} /> Answered Praise Report
                      </span>
                      <p className="text-xs text-emerald-200 italic font-medium leading-relaxed">
                        "{item.praise_report || 'Answered with Thanksgiving to God.'}"
                      </p>
                      {item.answered_at && (
                        <span className="text-[9px] text-emerald-400/80 font-mono block">
                          Recorded: {new Date(item.answered_at).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Card Footer: I Prayed & Pastoral Actions */}
                <div className="pt-3 border-t border-white/5 flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
                    <span className="font-bold text-white font-sans">{item.prayer_count}</span>
                    <span>Intercessors Standing</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* Mark Answered Button (Pastoral Staff) */}
                    {canViewPastoral && !item.is_answered && (
                      <button
                        type="button"
                        onClick={() => handleOpenAnswerModal(item)}
                        className="px-2.5 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-[11px] font-bold transition active:scale-95 cursor-pointer"
                        title="Record praise report and mark as answered"
                      >
                        Mark Answered
                      </button>
                    )}

                    {/* I Prayed Counter Button */}
                    <button
                      type="button"
                      disabled={prayedIds.includes(item.id)}
                      onClick={() => handleMarkPrayed(item)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition active:scale-95 cursor-pointer ${
                        prayedIds.includes(item.id)
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 cursor-default'
                          : 'bg-rose-500/10 hover:bg-rose-500/25 border border-rose-500/20 text-rose-300 hover:text-white'
                      }`}
                    >
                      <HandHeart size={14} className={prayedIds.includes(item.id) ? 'fill-rose-400' : ''} />
                      <span>{prayedIds.includes(item.id) ? 'Prayed' : 'I Prayed'}</span>
                    </button>
                  </div>
                </div>

              </article>
            ))}
          </div>
        )}

      </section>

      {/* 🌟 4. COMMIT 24/7 WATCH SLOT DRAWER */}
      {showSlotDrawer && (
        <div
          className="fixed inset-0 z-[80] flex justify-end bg-black/70 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowSlotDrawer(false);
          }}
        >
          <aside
            role="dialog"
            aria-modal="true"
            className="h-full w-full max-w-md overflow-y-auto border-l border-white/10 bg-slate-950 p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between border-b border-white/10 pb-4">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-amber-400 font-mono">
                  24/7 Church Watch Altar
                </span>
                <h3 className="text-base font-bold text-white mt-0.5">Commit One Hour on Watch</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Choose an available hourly slot. Select your committed slot to release it.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSlotDrawer(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between text-xs text-emerald-300">
              <span className="flex items-center gap-2 font-bold">
                <Users size={15} />
                <span>Active Intercessors Today:</span>
              </span>
              <strong className="font-mono text-sm">{todaySlots.length} Slots Filled</strong>
            </div>

            {/* 24-Hour Slots Grid */}
            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              {Array.from({ length: SLOT_COUNT }, (_, index) => {
                const ownSlot = ownSlotAt(index);
                const taken = slotTaken(index);
                const current = currentHour === index;

                return (
                  <button
                    key={index}
                    type="button"
                    disabled={taken}
                    onClick={() => bookSlot(index)}
                    className={`p-2.5 rounded-xl border text-left transition flex flex-col justify-between min-h-[58px] ${
                      ownSlot
                        ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 font-bold'
                        : taken
                        ? 'bg-white/[0.02] border-white/5 text-slate-600 cursor-not-allowed'
                        : 'bg-slate-900 border-white/10 text-slate-300 hover:border-cyan-400/40 hover:text-white cursor-pointer'
                    } ${current ? 'ring-2 ring-emerald-400' : ''}`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{slotLabel(index)}</span>
                      {current && <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />}
                    </div>
                    <span className="text-[10px] font-sans font-medium text-slate-400">
                      {ownSlot ? '✓ Your Slot (Release)' : taken ? 'Filled by Intercessor' : '+ Available'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pt-4 border-t border-white/10 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block font-mono">
                Currently Interceding:
              </span>
              {activeWarriors.length > 0 ? (
                activeWarriors.map((w) => (
                  <div key={w.id} className="p-2 rounded-xl bg-slate-900 border border-white/5 flex items-center justify-between text-xs">
                    <span className="font-bold text-white">{w.author_name}</span>
                    <span className="text-[10px] text-cyan-400 font-mono">{w.state || 'Tamil Nadu'}</span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500">No active watcher on duty for this exact hour.</p>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* 🌟 5. RAISE PRAYER REQUEST MODAL */}
      {showRequestModal && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg bg-slate-900 border border-white/15 rounded-3xl p-6 shadow-2xl space-y-4 text-slate-100 max-h-[92vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <HeartHandshake size={18} className="text-cyan-400" />
                  <span>Raise Prayer Request</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Raise a prayer burden on behalf of yourself, a leader, or church believer.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowRequestModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateRequest} className="space-y-3.5 text-xs">
              {/* Title / Subject */}
              <div>
                <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                  Prayer Burden Title / Subject *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Divine Healing for Brother Michael / Youth Revival"
                  value={requestForm.title}
                  onChange={(e) => setRequestForm({ ...requestForm, title: e.target.value })}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              {/* Category / Tab & Target State */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">Category / Stream *</label>
                  <select
                    value={requestForm.category}
                    onChange={(e) => setRequestForm({ ...requestForm, category: e.target.value })}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-cyan-300 font-bold focus:outline-none focus:border-cyan-400 cursor-pointer"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">Target India State *</label>
                  <select
                    value={requestForm.target_state}
                    onChange={(e) => setRequestForm({ ...requestForm, target_state: e.target.value })}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-amber-300 font-bold focus:outline-none focus:border-cyan-400 cursor-pointer"
                  >
                    {ALL_INDIA_STATES.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name} ({s.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Raised By Role & Author Name */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">Raised By Role *</label>
                  <select
                    value={requestForm.raised_by_role}
                    onChange={(e) => setRequestForm({ ...requestForm, raised_by_role: e.target.value })}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white font-bold focus:outline-none focus:border-cyan-400 cursor-pointer"
                  >
                    {ROLES_LIST.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">Requester / Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Requester Name"
                    value={requestForm.author_name}
                    onChange={(e) => setRequestForm({ ...requestForm, author_name: e.target.value })}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                  Prayer Intercession Details *
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Describe the prayer request, scriptures, or family situation..."
                  value={requestForm.description}
                  onChange={(e) => setRequestForm({ ...requestForm, description: e.target.value })}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl p-3 text-white leading-relaxed focus:outline-none focus:border-cyan-400"
                />
              </div>

              {/* Visibility Options */}
              <div>
                <label className="text-[11px] font-semibold text-slate-300 block mb-1">Visibility Level</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRequestForm({ ...requestForm, visibility: 'PUBLIC' })}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                      requestForm.visibility === 'PUBLIC'
                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 shadow'
                        : 'bg-slate-950 border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Globe2 size={14} />
                    <span>Public to Church Wall</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRequestForm({ ...requestForm, visibility: 'PASTORAL' })}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                      requestForm.visibility === 'PASTORAL'
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200 shadow'
                        : 'bg-slate-950 border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    <LockKeyhole size={14} />
                    <span>Pastoral Confidential Only</span>
                  </button>
                </div>
              </div>

              {error && <p className="text-xs text-rose-400">{error}</p>}

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowRequestModal(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs shadow-lg shadow-cyan-500/20 active:scale-95 transition cursor-pointer"
                >
                  Save &amp; Broadcast to Altar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 🌟 6. RECORD ANSWERED PRAISE REPORT MODAL */}
      {answeringPrayer && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-slate-900 border border-emerald-500/30 rounded-3xl p-6 shadow-2xl space-y-4 text-slate-100">
            <div className="flex items-start justify-between border-b border-white/10 pb-3">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <CheckCircle2 size={18} className="text-emerald-400" />
                  <span>Record Answered Testimony</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Record God’s faithfulness for the church bulletin and Praise Reports.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAnsweringPrayer(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-white/5 text-xs text-slate-300 space-y-1">
              <span className="text-[10px] text-slate-500 font-mono block">Request Being Answered:</span>
              <p className="font-bold text-white">{answeringPrayer.title}</p>
              <p className="text-[11px] text-slate-400 line-clamp-2">{answeringPrayer.description}</p>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                Praise Report / Testimony Note *
              </label>
              <textarea
                rows={3}
                placeholder="e.g. Miraculous recovery confirmed by doctors on Tuesday. Praise the Lord!"
                value={testimonyInput}
                onChange={(e) => setTestimonyInput(e.target.value)}
                className="w-full bg-slate-950 border border-white/10 rounded-xl p-3 text-xs text-white leading-relaxed focus:outline-none focus:border-emerald-400"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => setAnsweringPrayer(null)}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmAnswered}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold text-xs shadow-lg shadow-emerald-500/20 active:scale-95 transition cursor-pointer flex items-center gap-1.5"
              >
                <Check size={14} />
                <span>Confirm Answered Prayer</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🌟 7. NATIONAL & STATE PRAYER REPORT MODAL */}
      <NationalPrayerReportModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        prayers={prayers}
        slots={slots}
        session={session}
      />

    </main>
  );
}
