// src/components/prayer/IndiaPrayerMap.jsx
import React, { useState, useMemo } from 'react';
import {
  Globe2, MapPin, Flame, Users, Clock3, RotateCcw,
  Sparkles, ShieldCheck, ChevronRight, CheckCircle2, HeartHandshake
} from 'lucide-react';

export const ALL_INDIA_STATES = [
  // Southern Region
  { id: 'tamil-nadu', code: 'TN', name: 'Tamil Nadu', region: 'South', x: 220, y: 460, capital: 'Chennai', focus: 'Cathedral revival, village church planting, youth consecrated for ministry, and peace across southern coastal belts.' },
  { id: 'kerala', code: 'KL', name: 'Kerala', region: 'South', x: 195, y: 475, capital: 'Thiruvananthapuram', focus: 'Missions revival, diaspora spiritual awakening, family restoration, and protection of fellowship assemblies.' },
  { id: 'karnataka', code: 'KA', name: 'Karnataka', region: 'South', x: 190, y: 385, capital: 'Bengaluru', focus: 'Tech corridor revival, campus ministries, church protection in rural taluks, and pastoral wisdom.' },
  { id: 'andhra-pradesh', code: 'AP', name: 'Andhra Pradesh', region: 'South', x: 240, y: 375, capital: 'Amaravati', focus: 'Coastal gospel outreach, tribal ministries in agency areas, healing and deliverance.' },
  { id: 'telangana', code: 'TG', name: 'Telangana', region: 'South', x: 225, y: 335, capital: 'Hyderabad', focus: 'Metropolitan church unity, unreached rural districts, intercessory watchtowers in Hyderabad.' },
  { id: 'puducherry', code: 'PY', name: 'Puducherry', region: 'South', x: 245, y: 450, capital: 'Puducherry', focus: 'Spiritual revival in coastal hamlets, youth deliverance from addictions.' },

  // Western Region
  { id: 'maharashtra', code: 'MH', name: 'Maharashtra', region: 'West', x: 175, y: 300, capital: 'Mumbai', focus: 'Financial capital spiritual awakening, rural farmer relief, protection of pastors, and inner-city missions.' },
  { id: 'gujarat', code: 'GJ', name: 'Gujarat', region: 'West', x: 125, y: 260, capital: 'Gandhinagar', focus: 'Tribal district church protection, peaceful gospel testimony, enterprise integrity, and family unity.' },
  { id: 'goa', code: 'GA', name: 'Goa', region: 'West', x: 165, y: 395, capital: 'Panaji', focus: 'Coastal youth awakening, spiritual renewal of historical churches, freedom from substance bondage.' },
  { id: 'rajasthan', code: 'RJ', name: 'Rajasthan', region: 'West', x: 145, y: 190, capital: 'Jaipur', focus: 'Desert gospel breakthroughs, rural fellowship protection, water provision, and peaceful co-existence.' },

  // Northern Region
  { id: 'delhi', code: 'DL', name: 'Delhi', region: 'North', x: 200, y: 165, capital: 'New Delhi', focus: 'National leaders, Parliament, Supreme Court, constitutional freedoms, peace, and godly governance.' },
  { id: 'punjab', code: 'PB', name: 'Punjab', region: 'North', x: 165, y: 120, capital: 'Chandigarh', focus: 'Border security, rural youth deliverance from drugs, farmers’ welfare, and dynamic revival in villages.' },
  { id: 'haryana', code: 'HR', name: 'Haryana', region: 'North', x: 185, y: 145, capital: 'Chandigarh', focus: 'Agricultural families, industrial workers, righteous social reform, and church planting.' },
  { id: 'himachal-pradesh', code: 'HP', name: 'Himachal Pradesh', region: 'North', x: 195, y: 100, capital: 'Shimla', focus: 'Mountain valley outreach, protection of remote believers, and missionary courage.' },
  { id: 'jammu-kashmir', code: 'JK', name: 'Jammu & Kashmir', region: 'North', x: 175, y: 65, capital: 'Srinagar / Jammu', focus: 'Peace in the valley, protection of defense personnel, reconciliation, and hope for every home.' },
  { id: 'ladakh', code: 'LA', name: 'Ladakh', region: 'North', x: 215, y: 45, capital: 'Leh', focus: 'High altitude border peace, harsh climate sustenance, and tribal compassion ministries.' },
  { id: 'uttarakhand', code: 'UK', name: 'Uttarakhand', region: 'North', x: 220, y: 130, capital: 'Dehradun', focus: 'Himalayan pilgrim belt revival, student ministries, and disaster safety.' },
  { id: 'uttar-pradesh', code: 'UP', name: 'Uttar Pradesh', region: 'North', x: 250, y: 200, capital: 'Lucknow', focus: 'Heartland harvest, village church resilience, constitutional rights, and divine protection over pastors.' },

  // Central Region
  { id: 'madhya-pradesh', code: 'MP', name: 'Madhya Pradesh', region: 'Central', x: 210, y: 250, capital: 'Bhopal', focus: 'Central India tribal belts, peaceful assembly rights, forest area evangelism, and community upliftment.' },
  { id: 'chhattisgarh', code: 'CG', name: 'Chhattisgarh', region: 'Central', x: 275, y: 285, capital: 'Raipur', focus: 'Tribal pastors protection, healing revival in rural Bastar, and peace across interior villages.' },

  // Eastern Region
  { id: 'west-bengal', code: 'WB', name: 'West Bengal', region: 'East', x: 330, y: 255, capital: 'Kolkata', focus: 'Kolkata urban ministries, Sundarbans coastal relief, intellectual awakening, and cross-border safety.' },
  { id: 'bihar', code: 'BR', name: 'Bihar', region: 'East', x: 300, y: 205, capital: 'Patna', focus: 'Grassroots rural transformation, illiteracy alleviation, church planting multiplying across all districts.' },
  { id: 'jharkhand', code: 'JH', name: 'Jharkhand', region: 'East', x: 305, y: 245, capital: 'Ranchi', focus: 'Adivasi believer steadfastness, rural youth empowerment, and protection of faith-based healthcare.' },
  { id: 'odisha', code: 'OD', name: 'Odisha', region: 'East', x: 300, y: 310, capital: 'Bhubaneswar', focus: 'Kandhamal and coastal church flourishing, natural cyclone defense, and faithful missionary outreach.' },

  // North-Eastern Region
  { id: 'assam', code: 'AS', name: 'Assam', region: 'Northeast', x: 400, y: 185, capital: 'Dispur', focus: 'Brahmaputra flood resilience, tea garden worker revival, multi-ethnic brotherhood, and gospel unity.' },
  { id: 'meghalaya', code: 'ML', name: 'Meghalaya', region: 'Northeast', x: 395, y: 205, capital: 'Shillong', focus: 'Spiritual awakening in youth, revival of the Welsh missionary fire, and righteous governance.' },
  { id: 'arunachal-pradesh', code: 'AR', name: 'Arunachal Pradesh', region: 'Northeast', x: 445, y: 145, capital: 'Itanagar', focus: 'Mountain frontier protection, tribal fellowship expansion, and missionary health.' },
  { id: 'nagaland', code: 'NL', name: 'Nagaland', region: 'Northeast', x: 440, y: 180, capital: 'Kohima', focus: 'Global missionary mobilization, youth holiness, eradication of apathy, and corporate revival.' },
  { id: 'manipur', code: 'MN', name: 'Manipur', region: 'Northeast', x: 435, y: 215, capital: 'Imphal', focus: 'Peace and ethnic reconciliation, church reconstruction, relief for displaced families, and divine healing.' },
  { id: 'mizoram', code: 'MZ', name: 'Mizoram', region: 'Northeast', x: 415, y: 245, capital: 'Aizawl', focus: 'Continued missions commitment, cross-border humanitarian shelter, and Holy Spirit empowerment.' },
  { id: 'tripura', code: 'TR', name: 'Tripura', region: 'Northeast', x: 395, y: 235, capital: 'Agartala', focus: 'Border area peaceful witness, tribal village education, and church unity.' },
  { id: 'sikkim', code: 'SK', name: 'Sikkim', region: 'Northeast', x: 345, y: 165, capital: 'Gangtok', focus: 'Himalayan mountain peace, environmental safety, and pastoral encouragement.' }
];

export default function IndiaPrayerMap({
  prayers = [],
  slots = [],
  selectedState = null,
  onSelectState,
  onResetState,
  onOpenSlotDrawer
}) {
  const [hoveredState, setHoveredState] = useState(null);

  // Compute live state-wise stats from prayers and slots
  const stateStats = useMemo(() => {
    const stats = {};
    for (const state of ALL_INDIA_STATES) {
      stats[state.id] = {
        total: 0,
        active: 0,
        answered: 0,
        watchers: 0
      };
    }

    // Tabulate prayer requests
    for (const prayer of prayers) {
      const targetStateName = String(prayer.target_state || prayer.targetState || prayer.state || '').toLowerCase().trim();
      const matched = ALL_INDIA_STATES.find(
        (s) => s.id === targetStateName || s.name.toLowerCase() === targetStateName || s.code.toLowerCase() === targetStateName
      );
      if (matched) {
        stats[matched.id].total += 1;
        if (prayer.is_answered) {
          stats[matched.id].answered += 1;
        } else {
          stats[matched.id].active += 1;
        }
      }
    }

    // Tabulate active slot commitments
    for (const slot of slots) {
      if (slot.status !== 'CANCELLED') {
        const slotState = String(slot.state || slot.target_state || 'tamil-nadu').toLowerCase().trim();
        const matched = ALL_INDIA_STATES.find(
          (s) => s.id === slotState || s.name.toLowerCase() === slotState
        );
        if (matched) {
          stats[matched.id].watchers += 1;
        } else {
          // Default to Tamil Nadu HQ if unspecified
          stats['tamil-nadu'].watchers += 1;
        }
      }
    }

    return stats;
  }, [prayers, slots]);

  const activeFocusState = hoveredState || selectedState;
  const activeFocusStats = activeFocusState ? (stateStats[activeFocusState.id] || { total: 0, active: 0, answered: 0, watchers: 0 }) : null;

  return (
    <div className="rounded-3xl border border-white/10 bg-slate-950/80 backdrop-blur-xl p-4 sm:p-5 shadow-2xl relative overflow-hidden flex flex-col justify-between gap-4">
      
      {/* 1. Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-md shadow-cyan-500/20">
            <Globe2 size={16} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <span>National &amp; State Prayer Command Center</span>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                Live India Map
              </span>
            </h3>
            <p className="text-[11px] text-slate-400">Click a state to intercede or filter prayer feeds</p>
          </div>
        </div>

        {/* State Filter Badge & Reset Button */}
        <div className="flex items-center gap-2">
          {selectedState ? (
            <div className="flex items-center gap-1.5 bg-amber-500/15 border border-amber-500/30 px-2.5 py-1 rounded-xl text-xs">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
              <span className="font-bold text-amber-300">{selectedState.name}</span>
              <button
                type="button"
                onClick={onResetState}
                className="ml-1 text-slate-400 hover:text-white flex items-center gap-0.5 text-[10px] cursor-pointer"
                title="Reset to All India"
              >
                <RotateCcw size={11} />
                <span>All India</span>
              </button>
            </div>
          ) : (
            <span className="text-[11px] font-semibold text-slate-400 bg-white/5 border border-white/10 px-2.5 py-1 rounded-xl flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>National Overview (All 28 States &amp; 8 UTs)</span>
            </span>
          )}
        </div>
      </div>

      {/* 2. Interactive SVG Map & State Overlay Grid */}
      <div className="relative w-full min-h-[380px] sm:min-h-[420px] bg-[#070d18] rounded-2xl border border-white/10 overflow-hidden flex items-center justify-center p-2">
        
        {/* Subtle Ambient Glows */}
        <div className="absolute top-1/4 left-1/3 w-64 h-64 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        <svg
          viewBox="0 0 500 530"
          className="w-full h-full max-h-[440px] select-none"
          role="img"
          aria-label="Interactive Map of India with Prayer Hotspots"
        >
          <defs>
            <linearGradient id="indiaContinentGradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0f2b48" />
              <stop offset="50%" stopColor="#0c2035" />
              <stop offset="100%" stopColor="#081423" />
            </linearGradient>

            <pattern id="gridOverlay" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#38bdf8" strokeWidth="0.5" strokeOpacity="0.08" />
            </pattern>
          </defs>

          {/* Grid Background */}
          <rect width="500" height="530" fill="url(#gridOverlay)" />

          {/* Stylized Contour Geometry of India Subcontinent */}
          <path
            d="M 180 30 
               L 225 25 L 245 45 L 235 75 L 255 110 L 230 135 L 240 170 
               L 310 185 L 340 155 L 350 170 L 400 170 L 450 135 L 460 175 
               L 435 220 L 435 255 L 390 250 L 380 230 L 330 250 L 340 280 
               L 315 320 L 275 365 L 235 440 L 225 490 L 195 495 L 180 460 
               L 165 400 L 150 360 L 175 315 L 140 280 L 115 270 L 120 220 
               L 155 190 L 145 140 L 170 95 Z"
            fill="url(#indiaContinentGradient)"
            stroke="#0ea5e9"
            strokeWidth="1.8"
            strokeOpacity="0.5"
            strokeLinejoin="round"
          />

          {/* Major Regional Boundary Guidelines */}
          <path d="M 175 160 L 250 200 L 330 250" fill="none" stroke="#0ea5e9" strokeWidth="0.8" strokeDasharray="3 3" strokeOpacity="0.3" />
          <path d="M 175 310 L 275 365" fill="none" stroke="#0ea5e9" strokeWidth="0.8" strokeDasharray="3 3" strokeOpacity="0.3" />
          <path d="M 230 135 L 335 160 L 400 180" fill="none" stroke="#0ea5e9" strokeWidth="0.8" strokeDasharray="3 3" strokeOpacity="0.3" />

          {/* State Nodes & Interactive Pulsing Hotspots */}
          {ALL_INDIA_STATES.map((state) => {
            const isSelected = selectedState?.id === state.id;
            const isHovered = hoveredState?.id === state.id;
            const stats = stateStats[state.id] || { total: 0, active: 0, answered: 0, watchers: 0 };
            const hasActivity = stats.total > 0 || stats.watchers > 0;

            return (
              <g
                key={state.id}
                tabIndex="0"
                role="button"
                aria-label={`Prayer Node: ${state.name}`}
                className="cursor-pointer outline-none transition-all duration-150"
                onClick={() => onSelectState(state)}
                onMouseEnter={() => setHoveredState(state)}
                onMouseLeave={() => setHoveredState(null)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectState(state);
                  }
                }}
              >
                {/* Outer Activity Wave Rings */}
                {hasActivity && (
                  <circle
                    cx={state.x}
                    cy={state.y}
                    r={isSelected ? 16 : isHovered ? 13 : 9}
                    fill={isSelected ? '#f59e0b' : '#06b6d4'}
                    fillOpacity={isSelected ? 0.35 : 0.15}
                  >
                    <animate
                      attributeName="r"
                      values={isSelected ? '14;20;14' : '8;14;8'}
                      dur={isSelected ? '1.8s' : '2.5s'}
                      repeatCount="indefinite"
                    />
                  </circle>
                )}

                {/* Core Dot Pin */}
                <circle
                  cx={state.x}
                  cy={state.y}
                  r={isSelected ? 5.5 : isHovered ? 4.5 : 3.5}
                  fill={isSelected ? '#f59e0b' : hasActivity ? '#22d3ee' : '#94a3b8'}
                  stroke="#ffffff"
                  strokeWidth={isSelected ? 1.8 : 1}
                />

                {/* State Label Code */}
                <text
                  x={state.x + 6}
                  y={state.y + 3.5}
                  fill={isSelected ? '#fbbf24' : isHovered ? '#ffffff' : '#cbd5e1'}
                  fontSize={isSelected ? '9.5' : '8'}
                  fontWeight={isSelected || isHovered ? 'bold' : 'normal'}
                  className="pointer-events-none select-none drop-shadow-sm font-sans"
                >
                  {state.code}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Live Hover / Selection Overlay Card */}
        {activeFocusState && (
          <div className="absolute top-3 left-3 max-w-[270px] bg-slate-900/95 border border-white/15 p-3 rounded-2xl shadow-2xl backdrop-blur-md animate-in fade-in zoom-in-95 duration-150 z-20 space-y-2">
            <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
              <div className="flex items-center gap-1.5">
                <MapPin size={13} className="text-amber-400" />
                <span className="text-xs font-bold text-white">{activeFocusState.name}</span>
              </div>
              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-white/10 text-cyan-300 font-bold">
                {activeFocusState.region} India
              </span>
            </div>

            <p className="text-[10px] text-slate-300 leading-relaxed italic">
              "{activeFocusState.focus}"
            </p>

            <div className="grid grid-cols-3 gap-1.5 font-mono text-[9px] bg-slate-950 p-2 rounded-xl border border-white/5 text-center">
              <div>
                <span className="text-slate-500 block">Active</span>
                <span className="text-cyan-400 font-bold text-xs">{activeFocusStats?.active || 0}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Answered</span>
                <span className="text-emerald-400 font-bold text-xs">{activeFocusStats?.answered || 0}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Watchers</span>
                <span className="text-amber-400 font-bold text-xs">{activeFocusStats?.watchers || 0}</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => onSelectState(activeFocusState)}
                className="w-full text-center py-1 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-[10px] shadow cursor-pointer transition"
              >
                {selectedState?.id === activeFocusState.id ? 'Filter Active' : `Filter by ${activeFocusState.name}`}
              </button>
            </div>
          </div>
        )}

        {/* Floating Quick Action: All States Region Selector Bar */}
        <div className="absolute bottom-2 inset-x-2 flex items-center justify-between bg-slate-950/90 border border-white/10 px-3 py-1.5 rounded-xl text-[10px] backdrop-blur-md">
          <div className="flex items-center gap-2 overflow-x-auto pr-2">
            <span className="text-slate-400 shrink-0 font-bold uppercase text-[9px]">Priority States:</span>
            {['Tamil Nadu', 'Kerala', 'Karnataka', 'Maharashtra', 'Delhi', 'Uttar Pradesh', 'West Bengal', 'Punjab', 'Assam', 'Manipur'].map((sName) => {
              const matched = ALL_INDIA_STATES.find((s) => s.name === sName);
              const isSel = selectedState?.name === sName;
              return (
                <button
                  key={sName}
                  type="button"
                  onClick={() => matched && onSelectState(matched)}
                  className={`px-2 py-0.5 rounded-md font-semibold transition shrink-0 cursor-pointer ${
                    isSel
                      ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                      : 'bg-white/5 hover:bg-white/10 text-slate-300'
                  }`}
                >
                  {sName}
                </button>
              );
            })}
          </div>

          {selectedState && (
            <button
              type="button"
              onClick={onResetState}
              className="text-cyan-400 hover:text-cyan-300 font-bold text-[10px] shrink-0 ml-2 cursor-pointer flex items-center gap-1"
            >
              <RotateCcw size={10} />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

    </div>
  );
}
