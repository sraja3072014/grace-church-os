// src/components/settings/SupportHelpBook.jsx
// ==============================================================================
// GraceOS In-App A-to-Z Support & Help Book
// Searchable 5-Chapter Onboarding Manual with Interactive Supabase Checklist & PDF Print
// ==============================================================================

import React, { useState, useMemo } from 'react';
import {
  BookOpen, Search, Cloud, ShieldCheck, Building2, Layers, HardDrive,
  CheckCircle2, Copy, Printer, CheckSquare, Square, ExternalLink,
  Sparkles, Users, HeartHandshake, MapPin, Award, MessageSquare, HelpCircle
} from 'lucide-react';

const HELP_CHAPTERS = [
  {
    id: 'ch1_supabase',
    number: 'Chapter 1',
    title: 'Creating a New Church Cloud Database (Supabase Setup)',
    icon: Cloud,
    accent: 'text-cyan-400',
    badge: 'Onboarding',
    summary: 'Set up a free Supabase project in South Asia (Mumbai) and auto-create all 14 GraceOS tables in 1 click.',
    sections: [
      {
        heading: '1.1 Create Free Supabase Project',
        steps: [
          'Visit supabase.com and sign in (GitHub or Email).',
          'Click "New Project" inside your organization.',
          'Set Project Name (e.g., grace-cathedral-db) and a strong Database Password.',
          'Choose Region: South Asia (Mumbai) [ap-south-1] for lowest latency.',
          'Click "Create new project" and wait 1-2 minutes for provisioning.'
        ]
      },
      {
        heading: '1.2 Copy Your 3 Required Credentials',
        steps: [
          'Project URL: Go to Project Settings -> Data API -> Copy Project URL (https://<ref>.supabase.co).',
          'Anon Public Key: Go to Project Settings -> API Keys -> Copy the anon/public key.',
          'One-Time Personal Access Token (sbp_...): Click Account Avatar -> Account Preferences -> Access Tokens -> Generate New Token.'
        ]
      },
      {
        heading: '1.3 Run 1-Click Auto-Provisioner in GraceOS',
        steps: [
          'Open Settings -> Advanced Backup & Cloud Hub -> Supabase Live DB.',
          'Paste your Project URL and Anon Key, then click Save Supabase Settings.',
          'Click "Scan Cloud Schema" — GraceOS will detect missing tables and open the 1-Click Auto-Provisioner.',
          'Paste your one-time sbp_... token and click "Auto-Create All Church Tables (1-Click Setup)".',
          'Wait for "14/14 Tables Verified • Cloud Schema Healthy". Your token is wiped from memory immediately.'
        ]
      }
    ],
    checklist: [
      { id: 'c1', label: 'Created Supabase project in South Asia (Mumbai)', copyText: 'https://supabase.com/dashboard' },
      { id: 'c2', label: 'Copied Project URL from Project Settings -> Data API', copyText: 'Project Settings -> Data API' },
      { id: 'c3', label: 'Copied Anon Public Key from Project Settings -> API Keys', copyText: 'Project Settings -> API Keys' },
      { id: 'c4', label: 'Generated One-Time Access Token (sbp_...)', copyText: 'https://supabase.com/dashboard/account/tokens' },
      { id: 'c5', label: 'Verified 14/14 Tables Healthy via Scan Cloud Schema', copyText: 'Settings -> Advanced Backup & Cloud Hub -> Supabase Live DB' }
    ]
  },
  {
    id: 'ch2_auth_roles',
    number: 'Chapter 2',
    title: 'First-Time Login & Staff Role Setup (4 Roles)',
    icon: ShieldCheck,
    accent: 'text-emerald-400',
    badge: 'Security & RBAC',
    summary: 'Understand the 4 authorized console roles, staff registration, and Super Admin role preview switching.',
    sections: [
      {
        heading: '2.1 Authorized Console Roles Only',
        steps: [
          'SUPER_ADMIN (Super Admin / Senior Pastor): Full access including Staff Credentials, Payroll, RBAC, Cloud Setup, and Audit Logs.',
          'PASTOR (Pastor): Dashboard, Members, Attendance, Visitors, 24/7 Prayer Map, Broadcast Hub, and Reports.',
          'ADMIN_STAFF (Admin Staff): Members Directory, Attendance, Visitors Pipeline, and Broadcast Messenger.',
          'FINANCE_OFFICER (Finance Officer): Treasury Ledger, Expense Vouchers, 80G Receipts, and Financial Audit Exports.',
          'Note: General Church Members (MEMBER) and Leaders (LEADER) use the separate Grace Mobile App and are blocked from Desktop/Web login.'
        ]
      },
      {
        heading: '2.2 Managing Staff & Role Previewing',
        steps: [
          'To add staff: Super Admin opens Settings -> People & Access -> Staff Credentials and creates an account with one of the 4 console roles.',
          'Role Preview Switcher: Super Admin can click the top-right "Pastor Lead" profile dropdown to preview the UI as Pastor, Admin Staff, or Finance Officer.'
        ]
      }
    ]
  },
  {
    id: 'ch3_identity_80g',
    number: 'Chapter 3',
    title: 'Church Identity, 80G Tax Details & Branches',
    icon: Building2,
    accent: 'text-amber-400',
    badge: 'Administration',
    summary: 'Configure Main Church Profile, NGO PAN, 80G Order Numbers, Branch Campuses, and Property/Lease Vault.',
    sections: [
      {
        heading: '3.1 Main Church Profile & Logo',
        steps: [
          'Open Settings -> Church Administration -> Main Church Profile.',
          'Enter Church Name, Motto, Address, Phone, Email, and Trust Registration Number.',
          'Upload your Church Logo — this automatically brands all 80G Receipts and A4 Certificates.'
        ]
      },
      {
        heading: '3.2 80G Tax Engine, UPI & Branches',
        steps: [
          'Go to Settings -> Treasury & Taxation -> 80G Tax Engine Setup to enter your NGO PAN and Section 80G Approval Order No.',
          'Go to Bank Accounts & UPI to register your church UPI ID for instant QR offering receipts.',
          'Use Branch Campuses and Land, Lease & Trust Vault to track satellite churches, property deeds, and rental agreements.'
        ]
      }
    ]
  },
  {
    id: 'ch4_modules',
    number: 'Chapter 4',
    title: 'Complete Module-by-Module User Manual',
    icon: Layers,
    accent: 'text-indigo-400',
    badge: 'Daily Ops',
    summary: 'Step-by-step operations for Dashboard, Members, Attendance, Visitors, Finance, Prayer Map, Broadcast, and Certificates.',
    sections: [
      {
        heading: '4.1 Dashboard & Members Family Directory',
        steps: [
          'Dashboard shows live KPIs, monthly treasury inflows, and the Weekly Birthday & Anniversary Dispatcher.',
          'Members Directory groups households by Family ID (HEAD + Spouse + Children), supports GPS coordinates, printable QR ID cards, and CSV import/export.'
        ]
      },
      {
        heading: '4.2 Attendance Geofencing & Visitors Pipeline',
        steps: [
          'Mark service turnout manually or via QR check-in. Configure campus GPS radius in Settings -> Attendance & QR Setup.',
          'Track guests in Visitors Pipeline: 1st Visit -> Leader Called -> Home Visited -> Converted to Member.'
        ]
      },
      {
        heading: '4.3 Finance, UPI QR & 80G Certificates',
        steps: [
          'Record tithes, offerings, and expense vouchers with category breakdown.',
          'Generate donor UPI payment QR codes and print official Financial Year 80G Tax Exemption Certificates.'
        ]
      },
      {
        heading: '4.4 24/7 Church Watcher & India Prayer Map',
        steps: [
          'Click any Indian state on the interactive SVG map to filter prayer requests and view active 24/7 watchers.',
          'Switch across All Visible, State, Nation, Church & Community, and Answered tabs, assign 24/7 watch slots, and export National Prayer Reports.'
        ]
      },
      {
        heading: '4.5 Broadcast Hub & Special Wishes',
        steps: [
          'Bulk Broadcast Messenger: Send WhatsApp blasts or create reusable Festival, Special Service, and Urgent Prayer campaigns.',
          'Special Wishes Tab: Auto-detects member birthdays/anniversaries and lets you add custom Shop Opening, Business Anniversary, House Warming, or Custom Wishes.'
        ]
      },
      {
        heading: '4.6 Reports & Bulk Certificate Studio',
        steps: [
          'Open Reports -> 5. Certificates for Water Baptism, Child Dedication, Pastoral Recommendation, and Event/Competition Merit certificates.',
          'Use Single Mode for member database auto-fill, or Bulk Mode to select multiple children/members and print multi-page A4 PDFs with clean page breaks.'
        ]
      }
    ]
  },
  {
    id: 'ch5_backup_troubleshooting',
    number: 'Chapter 5',
    title: 'Local Disk Vault Backup & Troubleshooting',
    icon: HardDrive,
    accent: 'text-rose-400',
    badge: 'Maintenance',
    summary: 'Bind a physical disk backup folder, export JSON/SQL snapshots, and resolve common operational issues.',
    sections: [
      {
        heading: '5.1 Local Disk Vault & Snapshot Exports',
        steps: [
          'Open Settings -> System & Vault Node -> Local Drive Vault to link a dedicated folder (e.g., D:\\GraceOS_Vault) for automatic /database/*.json mirroring.',
          'Open Advanced Backup & Cloud Hub -> Local File Store & SQLite to download full JSON or SQL backups.'
        ]
      },
      {
        heading: '5.2 Common Troubleshooting',
        steps: [
          'Missing Supabase Tables: Re-run Scan Cloud Schema and use 1-Click Setup or Copy Master SQL.',
          'WhatsApp Dispatch Blocked: Ensure WhatsApp Desktop or web.whatsapp.com is logged in on your default browser.',
          'Bulk Certificate Page Breaks: Enable Landscape orientation and Background Graphics in your print dialog.',
          'Member Login Error: Confirm the user has one of the 4 staff console roles; Members/Leaders use the Grace Mobile App.'
        ]
      }
    ]
  }
];

export default function SupportHelpBook() {
  const [activeChapterId, setActiveChapterId] = useState(HELP_CHAPTERS[0].id);
  const [searchQuery, setSearchQuery] = useState('');
  const [checkedItems, setCheckedItems] = useState(() => {
    try {
      const saved = localStorage.getItem('graceos_help_checklist');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [copiedId, setCopiedId] = useState('');

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return HELP_CHAPTERS;
    return HELP_CHAPTERS.filter((ch) => {
      if (ch.title.toLowerCase().includes(q) || ch.summary.toLowerCase().includes(q)) return true;
      return ch.sections.some(
        (s) =>
          s.heading.toLowerCase().includes(q) ||
          s.steps.some((st) => st.toLowerCase().includes(q))
      );
    });
  }, [searchQuery]);

  const activeChapter =
    filteredChapters.find((c) => c.id === activeChapterId) ||
    filteredChapters[0] ||
    HELP_CHAPTERS[0];

  const toggleChecklist = (id) => {
    const next = { ...checkedItems, [id]: !checkedItems[id] };
    setCheckedItems(next);
    localStorage.setItem('graceos_help_checklist', JSON.stringify(next));
  };

  const copyToClipboard = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(''), 2000);
  };

  const handlePrintFullManual = () => {
    const printWin = window.open('', '_blank', 'width=980,height=760');
    if (!printWin) return;

    const chaptersHtml = HELP_CHAPTERS.map(
      (ch) => `
      <div class="chapter">
        <div class="ch-tag">${ch.number} • ${ch.badge}</div>
        <h2>${ch.title}</h2>
        <p class="summary">${ch.summary}</p>
        ${ch.sections
          .map(
            (sec) => `
          <h3>${sec.heading}</h3>
          <ol>
            ${sec.steps.map((st) => `<li>${st}</li>`).join('')}
          </ol>
        `
          )
          .join('')}
      </div>
    `
    ).join('');

    printWin.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>GraceOS — A-to-Z User Help Book</title>
          <style>
            @page { size: A4 portrait; margin: 16mm; }
            body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; line-height: 1.55; margin: 0; padding: 0; }
            .cover { border-bottom: 3px solid #0284c7; padding-bottom: 14px; margin-bottom: 22px; }
            .cover h1 { margin: 0; font-size: 24px; color: #0f172a; }
            .cover p { margin: 4px 0 0 0; font-size: 12px; color: #475569; }
            .chapter { margin-bottom: 24px; page-break-inside: avoid; }
            .ch-tag { font-size: 10px; font-weight: 800; text-transform: uppercase; color: #0284c7; letter-spacing: 0.8px; }
            h2 { margin: 2px 0 6px 0; font-size: 17px; color: #0f172a; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; }
            .summary { font-size: 12px; color: #475569; margin: 0 0 10px 0; }
            h3 { font-size: 13px; color: #1e293b; margin: 12px 0 6px 0; }
            ol { margin: 0 0 8px 18px; padding: 0; font-size: 12px; color: #334155; }
            li { margin-bottom: 4px; }
          </style>
        </head>
        <body>
          <div class="cover">
            <h1>GraceOS — Official Church Onboarding &amp; User Help Book</h1>
            <p>Complete A-to-Z Administrator, Pastoral &amp; Finance Console Manual • Generated ${new Date().toLocaleDateString('en-IN')}</p>
          </div>
          ${chaptersHtml}
          <script>window.onload = function() { window.print(); };</script>
        </body>
      </html>
    `);
    printWin.document.close();
  };

  return (
    <div className="space-y-5 animate-in fade-in pb-8">
      {/* Header Banner */}
      <div className="win11-card p-5 rounded-3xl border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
              <Sparkles size={11} />
              A-to-Z Onboarding &amp; Support Center
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
            <BookOpen className="text-cyan-400" size={22} />
            <span>GraceOS User Help Book</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Step-by-step cloud setup, staff RBAC guide, module manuals, and troubleshooting.
          </p>
        </div>

        <button
          type="button"
          onClick={handlePrintFullManual}
          className="px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 text-white text-xs font-bold rounded-xl shadow-lg shadow-cyan-500/20 flex items-center gap-2 cursor-pointer transition shrink-0"
        >
          <Printer size={15} />
          <span>Download / Print Full Help Book (PDF)</span>
        </button>
      </div>

      {/* Live Search Bar */}
      <div className="relative">
        <Search size={15} className="absolute left-3.5 top-3 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search help topics (e.g., Supabase, sbp_, 80G, Baptism, Prayer Map, Bulk Certificate, Vault)..."
          className="w-full bg-black/40 border border-white/10 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400"
        />
      </div>

      {/* Chapter Layout: Sidebar + Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Chapter Navigation */}
        <div className="lg:col-span-4 space-y-2">
          {filteredChapters.length === 0 ? (
            <div className="p-4 rounded-2xl bg-black/30 border border-white/10 text-xs text-slate-400 text-center">
              No chapters match "{searchQuery}".
            </div>
          ) : (
            filteredChapters.map((ch) => {
              const Icon = ch.icon;
              const isActive = activeChapter?.id === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setActiveChapterId(ch.id)}
                  className={`w-full text-left p-3.5 rounded-2xl border transition cursor-pointer flex items-start gap-3 ${
                    isActive
                      ? 'bg-cyan-500/15 border-cyan-500/40 text-white shadow-lg shadow-cyan-500/10'
                      : 'bg-black/30 border-white/5 text-slate-400 hover:text-white hover:border-white/15'
                  }`}
                >
                  <Icon size={18} className={`${ch.accent} shrink-0 mt-0.5`} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400 font-bold">
                        {ch.number}
                      </span>
                      <span className="text-[9px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-slate-300">
                        {ch.badge}
                      </span>
                    </div>
                    <div className="text-xs font-bold mt-0.5 leading-snug">{ch.title}</div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Right Chapter Content */}
        <div className="lg:col-span-8 win11-card p-6 rounded-3xl border border-white/10 space-y-6">
          <div className="border-b border-white/10 pb-4">
            <div className="flex items-center gap-2 text-[11px] font-mono text-cyan-400 font-bold uppercase tracking-wider">
              <span>{activeChapter.number}</span>
              <span>•</span>
              <span>{activeChapter.badge}</span>
            </div>
            <h3 className="text-base sm:text-lg font-black text-white mt-1">
              {activeChapter.title}
            </h3>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              {activeChapter.summary}
            </p>
          </div>

          {/* Interactive Supabase Setup Checklist (Chapter 1) */}
          {activeChapter.checklist && (
            <div className="p-4 rounded-2xl bg-cyan-950/25 border border-cyan-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 size={14} />
                  Interactive Supabase Setup Checklist
                </h4>
                <span className="text-[10px] font-mono text-cyan-400">
                  {activeChapter.checklist.filter((i) => checkedItems[i.id]).length}/{activeChapter.checklist.length} Done
                </span>
              </div>

              <div className="space-y-2">
                {activeChapter.checklist.map((item) => {
                  const done = !!checkedItems[item.id];
                  return (
                    <div
                      key={item.id}
                      className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 transition ${
                        done
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                          : 'bg-black/30 border-white/5 text-slate-200'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleChecklist(item.id)}
                        className="flex items-center gap-2.5 text-left text-xs cursor-pointer flex-1"
                      >
                        {done ? (
                          <CheckSquare size={15} className="text-emerald-400 shrink-0" />
                        ) : (
                          <Square size={15} className="text-slate-500 shrink-0" />
                        )}
                        <span className={done ? 'line-through opacity-80' : 'font-medium'}>
                          {item.label}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => copyToClipboard(item.id, item.copyText)}
                        className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded-lg text-[10px] font-mono flex items-center gap-1 cursor-pointer shrink-0 border border-white/10"
                        title={`Copy: ${item.copyText}`}
                      >
                        <Copy size={11} />
                        <span>{copiedId === item.id ? 'Copied!' : 'Copy Path'}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Chapter Sections */}
          <div className="space-y-5">
            {activeChapter.sections.map((sec, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-black/30 border border-white/5 space-y-2.5">
                <h4 className="text-xs font-bold text-white flex items-center gap-2">
                  <span className="w-1.5 h-4 rounded-full bg-cyan-400"></span>
                  <span>{sec.heading}</span>
                </h4>
                <ol className="space-y-2 pl-4 list-decimal text-xs text-slate-300 leading-relaxed">
                  {sec.steps.map((step, sIdx) => (
                    <li key={sIdx} className="pl-1">
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
