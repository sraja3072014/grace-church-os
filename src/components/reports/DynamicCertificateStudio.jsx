// src/components/reports/DynamicCertificateStudio.jsx
// ==============================================================================
// GraceOS Dynamic Certificate Studio & Bulk Multi-Page Print Engine
// 4 Certificate Types, Member DB Auto-Fill, Bulk Multi-Page A4 Printing & Audit Registry
// ==============================================================================

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Award, Printer, Download, Sparkles, Check, CheckCircle2, 
  Search, Filter, Users, UserCheck, Calendar, FileText, 
  ChevronDown, ChevronRight, X, Eye, RefreshCw, Layers, 
  ShieldCheck, Trash2, Copy, History, Star, Heart, Droplets, 
  Church, BookOpen, AlertCircle, ArrowRight, UserPlus, CheckSquare, Square
} from 'lucide-react';
import { soundFX } from '../../utils/audioEngine';
import { logAuditEvent } from '../../utils/auditLogger';
import { getVaultData, setVaultData } from '../../utils/vaultStore';

// ─── Certificate Types Registry ───────────────────────────────────────────────
export const CERTIFICATE_TYPES = [
  {
    id: 'WATER_BAPTISM',
    name: 'Water Baptism Certificate',
    tamilName: 'நீர் ஞானஸ்நான சான்றிதழ்',
    icon: Droplets,
    badgeColor: 'from-cyan-500 to-blue-600',
    accentText: 'text-cyan-400',
    borderStyle: 'border-cyan-500/30',
    desc: 'Sacrament of water immersion in the name of the Father, Son, and Holy Spirit.'
  },
  {
    id: 'CHILD_DEDICATION',
    name: 'Child Dedication Certificate',
    tamilName: 'குழந்தை பிரதிஷ்டை சான்றிதழ்',
    icon: Heart,
    badgeColor: 'from-rose-500 to-pink-600',
    accentText: 'text-rose-400',
    borderStyle: 'border-rose-500/30',
    desc: 'Solemn dedication of infants and children in parental covenant and congregational blessing.'
  },
  {
    id: 'PASTORAL_RECOMMENDATION',
    name: 'Pastoral Recommendation Letter',
    tamilName: 'சபை பரிந்துரை சான்றிதழ்',
    icon: Church,
    badgeColor: 'from-emerald-500 to-teal-600',
    accentText: 'text-emerald-400',
    borderStyle: 'border-emerald-500/30',
    desc: 'Bona fide membership verification for relocation, employment, or academic admission.'
  },
  {
    id: 'EVENT_APPRECIATION',
    name: 'Event & Competition Merit Certificate',
    tamilName: 'பாராட்டு மற்றும் வெற்றிச் சான்றிதழ்',
    icon: Award,
    badgeColor: 'from-amber-500 to-orange-600',
    accentText: 'text-amber-400',
    borderStyle: 'border-amber-500/30',
    desc: 'Recognition for Christmas festivals, Sunday School exams, VBS, singing, and dance events.'
  }
];

export const SCRIPTURE_OPTIONS = {
  WATER_BAPTISM: [
    '"Therefore go and make disciples of all nations, baptizing them in the name of the Father and of the Son and of the Holy Spirit." — Matthew 28:19',
    '"We were therefore buried with him through baptism into death in order that, just as Christ was raised from the dead through the glory of the Father, we too may live a new life." — Romans 6:4',
    '"Whoever believes and is baptized will be saved." — Mark 16:16'
  ],
  CHILD_DEDICATION: [
    '"Start children off on the way they should go, and even when they are old they will not turn from it." — Proverbs 22:6',
    '"Let the little children come to me, and do not hinder them, for the kingdom of God belongs to such as these." — Mark 10:14',
    '"For this child I prayed, and the LORD has granted the desires of my heart." — 1 Samuel 1:27'
  ],
  PASTORAL_RECOMMENDATION: [
    '"Let your light shine before others, that they may see your good deeds and glorify your Father in heaven." — Matthew 5:16',
    '"Whatever you do, work at it with all your heart, as working for the Lord, not for human masters." — Colossians 3:23'
  ],
  EVENT_APPRECIATION: [
    '"Do you not know that in a race all the runners run, but only one gets the prize? Run in such a way as to get the prize." — 1 Corinthians 9:24',
    '"Whatever you do, do it all for the glory of God." — 1 Corinthians 10:31',
    '"Well done, good and faithful servant! You have been faithful with a few things; I will put you in charge of many things." — Matthew 25:21'
  ]
};

export const AWARD_TIERS = [
  '1st Prize (Winner)',
  '2nd Prize (Runner Up)',
  '3rd Prize',
  'Winner',
  'Special Appreciation',
  'Outstanding Performance',
  'Active Participation',
  'Merit Award'
];

export default function DynamicCertificateStudio({ session }) {
  // ── Mode Switch: Single vs. Bulk Mode ────────────────────────────────────────
  const [studioMode, setStudioMode] = useState('single'); // 'single' | 'bulk'
  const [selectedCertType, setSelectedCertType] = useState('WATER_BAPTISM');
  const [toastMessage, setToastMessage] = useState('');
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [historySearch, setHistorySearch] = useState('');
  const [previewModalOpen, setPreviewModalOpen] = useState(false);

  // ── Church Profile from Vault / localStorage ─────────────────────────────────
  const churchConfig = useMemo(() => {
    try {
      const saved = localStorage.getItem('graceos_main_church');
      const parsed = saved ? JSON.parse(saved) : {};
      return {
        churchName: parsed.churchName || 'Grace Cathedral Church',
        trustRegNo: parsed.registrationNo || parsed.trustRegNo || 'TR-TN-2024-9842',
        seniorPastor: parsed.seniorPastor || session?.username || 'Rev. Senior Pastor',
        address: parsed.address || '124, Grace Cathedral Road, City Center, Tamil Nadu - 638660',
        phone: parsed.phone || '+91 98765 43210',
        email: parsed.email || 'contact@gracechurch.org',
        motto: parsed.tagline || parsed.motto || 'Transforming Lives, Building Generations in Grace'
      };
    } catch {
      return {
        churchName: 'Grace Cathedral Church',
        trustRegNo: 'TR-TN-2024-9842',
        seniorPastor: session?.username || 'Rev. Senior Pastor',
        address: '124, Grace Cathedral Road, City Center, Tamil Nadu - 638660',
        phone: '+91 98765 43210',
        email: 'contact@gracechurch.org',
        motto: 'Transforming Lives, Building Generations in Grace'
      };
    }
  }, [session]);

  const churchLogo = useMemo(() => {
    return localStorage.getItem('graceos_church_logo') || null;
  }, []);

  // ── Member Database Flattening for Search & Auto-Fill ────────────────────────
  const [membersList, setMembersList] = useState([]);
  const [searchMemberQuery, setSearchMemberQuery] = useState('');
  const [isMemberDropdownOpen, setIsMemberDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    let isMounted = true;
    async function loadMembers() {
      try {
        const raw = await getVaultData('members', null);
        const families = Array.isArray(raw) ? raw : (() => {
          try {
            const ls = localStorage.getItem('app_members_family_database');
            return ls ? JSON.parse(ls) : [];
          } catch { return []; }
        })();

        const flattened = [];
        families.forEach((fam) => {
          const familyName = fam.familyName || 'Family';
          const familyId = fam.familyId || fam.id || 'FAM';
          
          // Head of Household
          if (fam.headMember && (fam.headMember.name || fam.headMember.fullName)) {
            const headName = fam.headMember.name || fam.headMember.fullName;
            const headGender = fam.headMember.gender || 'Male';
            const headDob = fam.headMember.dob || fam.headMember.dateOfBirth || '';
            const headAge = fam.headMember.age || (headDob ? Math.floor((new Date() - new Date(headDob)) / 31557600000) : '');
            const headBaptism = fam.headMember.baptismDate || fam.headMember.waterBaptismDate || '';

            // Attempt to find spouse
            const spouse = (fam.members || []).find(m => 
              String(m.relationship || m.roleInFamily || '').toLowerCase().includes('spouse') ||
              String(m.relationship || m.roleInFamily || '').toLowerCase().includes('wife') ||
              String(m.relationship || m.roleInFamily || '').toLowerCase().includes('husband')
            );
            const spouseName = spouse ? (spouse.name || spouse.fullName) : '';

            flattened.push({
              memberId: fam.headMember.memberId || fam.headMember.id || `${familyId}-H`,
              name: headName,
              familyName,
              familyId,
              roleInFamily: 'Head of Household',
              gender: headGender,
              dob: headDob,
              age: headAge,
              baptismDate: headBaptism,
              isBaptized: !!headBaptism,
              phone: fam.headMember.phone || '',
              fatherName: '',
              motherName: '',
              spouseName: spouseName,
              isHead: true,
              isChild: headAge !== '' && Number(headAge) < 18
            });
          }

          // Family members & children
          (fam.members || []).forEach((m, idx) => {
            if (m.name || m.fullName) {
              const mName = m.name || m.fullName;
              const mRole = m.relationship || m.roleInFamily || 'Member';
              const mGender = m.gender || '';
              const mDob = m.dob || m.dateOfBirth || '';
              const mAge = m.age || (mDob ? Math.floor((new Date() - new Date(mDob)) / 31557600000) : '');
              const mBaptism = m.baptismDate || m.waterBaptismDate || '';

              const isChild = (
                String(mRole).toLowerCase().includes('son') ||
                String(mRole).toLowerCase().includes('daughter') ||
                String(mRole).toLowerCase().includes('child') ||
                (mAge !== '' && Number(mAge) < 18)
              );

              const head = fam.headMember || {};
              const headName = head.name || head.fullName || '';
              const spouse = (fam.members || []).find(x => 
                x !== m && (
                  String(x.relationship || x.roleInFamily || '').toLowerCase().includes('spouse') ||
                  String(x.relationship || x.roleInFamily || '').toLowerCase().includes('wife') ||
                  String(x.relationship || x.roleInFamily || '').toLowerCase().includes('mother')
                )
              );
              const spouseName = spouse ? (spouse.name || spouse.fullName) : '';

              flattened.push({
                memberId: m.memberId || m.id || `${familyId}-${idx + 1}`,
                name: mName,
                familyName,
                familyId,
                roleInFamily: mRole,
                gender: mGender,
                dob: mDob,
                age: mAge,
                baptismDate: mBaptism,
                isBaptized: !!mBaptism,
                phone: m.phone || fam.headMember?.phone || '',
                fatherName: head.gender === 'Female' ? spouseName : headName,
                motherName: head.gender === 'Female' ? headName : spouseName,
                spouseName: String(mRole).toLowerCase().includes('spouse') ? headName : '',
                isHead: false,
                isChild: isChild
              });
            }
          });
        });

        if (isMounted) setMembersList(flattened);
      } catch (err) {
        console.error('[DynamicCertificateStudio] Error loading members:', err);
      }
    }

    loadMembers();
    return () => { isMounted = false; };
  }, []);

  // Close member search dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsMemberDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // ── Single Certificate Form State ────────────────────────────────────────────
  const [singleForm, setSingleForm] = useState({
    memberId: '',
    recipientName: '',
    dob: '',
    gender: 'Male',
    fatherOrSpouseName: '',
    fatherName: '',
    motherName: '',
    baptismDate: new Date().toISOString().slice(0, 10),
    baptismLocation: 'Grace Cathedral Main Sanctuary',
    dedicationDate: new Date().toISOString().slice(0, 10),
    officiatingPastor: churchConfig.seniorPastor,
    scriptureVerse: SCRIPTURE_OPTIONS.WATER_BAPTISM[0],
    memberSince: '2020',
    destination: 'Grace Assemblies of God, Chennai',
    purpose: 'Relocation & Membership Letter of Commendation',
    issueDate: new Date().toISOString().slice(0, 10),
    seniorPastor: churchConfig.seniorPastor,
    // Event specific
    eventName: 'Christmas Carols & Youth Festival 2026',
    category: 'Group Dance & Scripture Recitation',
    award: '1st Prize (Winner)',
    eventDate: new Date().toISOString().slice(0, 10),
    signingAuthority: `${churchConfig.seniorPastor} & Sunday School Superintendent`
  });

  // Keep scripture in sync when switching certificate types in single mode
  const handleTypeChange = (typeId) => {
    setSelectedCertType(typeId);
    const scriptures = SCRIPTURE_OPTIONS[typeId] || [];
    if (scriptures.length > 0) {
      setSingleForm(prev => ({
        ...prev,
        scriptureVerse: scriptures[0]
      }));
    }
  };

  // ── Auto-Fill Member Details into Single Form ─────────────────────────────────
  const handleSelectMemberAutoFill = (member) => {
    soundFX?.playClickPop?.();
    setSingleForm(prev => ({
      ...prev,
      memberId: member.memberId,
      recipientName: member.name,
      dob: member.dob || prev.dob,
      gender: member.gender || prev.gender,
      fatherOrSpouseName: member.fatherName || member.spouseName || prev.fatherOrSpouseName,
      fatherName: member.fatherName || prev.fatherName,
      motherName: member.motherName || prev.motherName,
      baptismDate: member.baptismDate || prev.baptismDate,
      memberSince: member.baptismDate ? member.baptismDate.slice(0, 4) : prev.memberSince,
    }));
    setIsMemberDropdownOpen(false);
    setSearchMemberQuery(member.name);
    showToast(`✓ Auto-filled details for ${member.name} (${member.roleInFamily})`);
  };

  // ── Filtered Members for Dropdown Search ─────────────────────────────────────
  const filteredSearchMembers = useMemo(() => {
    if (!searchMemberQuery.trim()) return membersList.slice(0, 15);
    const q = searchMemberQuery.toLowerCase();
    return membersList.filter(m => 
      m.name.toLowerCase().includes(q) ||
      m.memberId.toLowerCase().includes(q) ||
      m.familyName.toLowerCase().includes(q)
    ).slice(0, 20);
  }, [membersList, searchMemberQuery]);

  // ── Bulk Mode State ──────────────────────────────────────────────────────────
  const [bulkFilterChip, setBulkFilterChip] = useState('ALL'); // 'ALL' | 'CHILDREN' | 'HEADS' | 'BAPTIZED'
  const [bulkSearchQuery, setBulkSearchQuery] = useState('');
  const [selectedRecipientIds, setSelectedRecipientIds] = useState(new Set());
  const [bulkOverrides, setBulkOverrides] = useState({}); // { [memberId]: { award, category } }

  // Shared event fields for bulk generation
  const [bulkEventConfig, setBulkEventConfig] = useState({
    certType: 'EVENT_APPRECIATION',
    eventName: 'Annual Christmas Festival & Competitions 2026',
    defaultCategory: 'Scripture Memory & Group Worship',
    defaultAward: '1st Prize (Winner)',
    eventDate: new Date().toISOString().slice(0, 10),
    signingAuthority: `${churchConfig.seniorPastor} & Festival Director`,
    officiatingPastor: churchConfig.seniorPastor,
    scriptureVerse: SCRIPTURE_OPTIONS.EVENT_APPRECIATION[0]
  });

  const filteredBulkMembers = useMemo(() => {
    let list = membersList;
    if (bulkFilterChip === 'CHILDREN') {
      list = list.filter(m => m.isChild);
    } else if (bulkFilterChip === 'HEADS') {
      list = list.filter(m => m.isHead);
    } else if (bulkFilterChip === 'BAPTIZED') {
      list = list.filter(m => m.isBaptized);
    }

    if (bulkSearchQuery.trim()) {
      const q = bulkSearchQuery.toLowerCase();
      list = list.filter(m => 
        m.name.toLowerCase().includes(q) ||
        m.memberId.toLowerCase().includes(q) ||
        m.familyName.toLowerCase().includes(q)
      );
    }
    return list;
  }, [membersList, bulkFilterChip, bulkSearchQuery]);

  const handleToggleRecipient = (memberId) => {
    setSelectedRecipientIds(prev => {
      const next = new Set(prev);
      if (next.has(memberId)) next.delete(memberId);
      else next.add(memberId);
      return next;
    });
  };

  const handleSelectAllFiltered = () => {
    soundFX?.playClickPop?.();
    setSelectedRecipientIds(prev => {
      const next = new Set(prev);
      filteredBulkMembers.forEach(m => next.add(m.memberId));
      return next;
    });
    showToast(`Selected all ${filteredBulkMembers.length} filtered members.`);
  };

  const handleClearSelection = () => {
    setSelectedRecipientIds(new Set());
  };

  // ── Issued Certificates History Register ─────────────────────────────────────
  const [issuedCertificates, setIssuedCertificates] = useState(() => {
    try {
      const saved = localStorage.getItem('graceos_issued_certificates');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  const getNextSerialNo = () => {
    const year = new Date().getFullYear();
    let counter = 1;
    try {
      const savedCount = localStorage.getItem('graceos_cert_seq_count');
      if (savedCount) counter = parseInt(savedCount, 10) + 1;
    } catch {}
    localStorage.setItem('graceos_cert_seq_count', counter.toString());
    return `CERT-${year}-${String(counter).padStart(4, '0')}`;
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  // ── Print Engine: Isolated Window with Ornate A4 Landscape Layout ───────────
  const generateCertificateHtml = (cert) => {
    const typeMeta = CERTIFICATE_TYPES.find(t => t.id === cert.type) || CERTIFICATE_TYPES[0];

    return `
      <div class="cert-page">
        <div class="cert-border-outer">
          <div class="cert-border-inner">
            <!-- Corner Ornaments -->
            <div class="corner-ornament top-left">❖</div>
            <div class="corner-ornament top-right">❖</div>
            <div class="corner-ornament bottom-left">❖</div>
            <div class="corner-ornament bottom-right">❖</div>

            <!-- Header: Church Branding -->
            <div class="cert-header">
              <div class="church-crest">
                ${churchLogo ? `<img src="${churchLogo}" class="church-logo-img" alt="Church Logo" />` : `<div class="church-crest-emblem">✟</div>`}
              </div>
              <h1 class="church-title">${churchConfig.churchName}</h1>
              <p class="church-tagline">${churchConfig.motto}</p>
              <p class="church-meta">${churchConfig.address} • Reg. No: ${churchConfig.trustRegNo} • Phone: ${churchConfig.phone}</p>
            </div>

            <!-- Certificate Title Ribbon -->
            <div class="cert-title-container">
              <div class="title-ribbon-line"></div>
              <h2 class="cert-main-title">${typeMeta.name}</h2>
              <div class="cert-tamil-subtitle">${typeMeta.tamilName}</div>
              <div class="title-ribbon-line"></div>
            </div>

            <!-- Body Statement -->
            <div class="cert-body">
              <p class="cert-intro">This is to officially and solemnly certify that</p>
              
              <div class="recipient-name-wrap">
                <span class="recipient-name">${cert.recipientName || 'Beloved in Christ'}</span>
                ${cert.memberId ? `<span class="member-id-tag">(${cert.memberId})</span>` : ''}
              </div>

              <!-- Context-specific narrative -->
              ${cert.type === 'WATER_BAPTISM' ? `
                <p class="cert-citation">
                  Having witnessed and publicly confessed personal faith in our Lord and Savior Jesus Christ, was baptized by water immersion in accordance with the Holy Scriptures, in the Name of the <strong>Father</strong>, and of the <strong>Son</strong>, and of the <strong>Holy Spirit</strong>.
                </p>
                <div class="cert-details-grid">
                  <div class="detail-cell"><strong>Date of Birth:</strong> ${cert.dob || '—'}</div>
                  <div class="detail-cell"><strong>Father / Spouse:</strong> ${cert.fatherOrSpouseName || '—'}</div>
                  <div class="detail-cell"><strong>Baptism Date:</strong> ${cert.baptismDate || '—'}</div>
                  <div class="detail-cell"><strong>Location:</strong> ${cert.baptismLocation || 'Main Sanctuary'}</div>
                </div>
              ` : ''}

              ${cert.type === 'CHILD_DEDICATION' ? `
                <p class="cert-citation">
                  Was solemnly dedicated to Almighty God through holy prayer, pastoral blessing, and covenant pledge of the parents before the congregation of believers, commending this precious child into divine care and Christian nurture.
                </p>
                <div class="cert-details-grid">
                  <div class="detail-cell"><strong>Child's Date of Birth:</strong> ${cert.dob || '—'}</div>
                  <div class="detail-cell"><strong>Gender:</strong> ${cert.gender || '—'}</div>
                  <div class="detail-cell"><strong>Father's Name:</strong> ${cert.fatherName || '—'}</div>
                  <div class="detail-cell"><strong>Mother's Name:</strong> ${cert.motherName || '—'}</div>
                  <div class="detail-cell" style="grid-column: span 2;"><strong>Dedication Date:</strong> ${cert.dedicationDate || '—'}</div>
                </div>
              ` : ''}

              ${cert.type === 'PASTORAL_RECOMMENDATION' ? `
                <p class="cert-citation">
                  Is a bona fide, active, and communicant member in good standing of ${churchConfig.churchName} since <strong>${cert.memberSince || 'the year of joining'}</strong>. We commend them with full confidence for Christian fellowship, employment, higher education, or membership transfer to:
                </p>
                <div class="recommendation-box">
                  <strong>Destination / Purpose:</strong> ${cert.destination || 'Believers Fellowship'} • <em>${cert.purpose || 'Relocation Transfer'}</em>
                </div>
              ` : ''}

              ${cert.type === 'EVENT_APPRECIATION' ? `
                <p class="cert-citation">
                  Is warmly awarded this certificate of honor and recognition for exceptional talent, dedicated effort, and joyful participation in:
                </p>
                <div class="event-hero-banner">
                  <span class="event-name">${cert.eventName || 'Annual Church Festival'}</span>
                  <div class="award-pill-gold">${cert.award || 'Special Merit'}</div>
                </div>
                <div class="cert-details-grid">
                  <div class="detail-cell"><strong>Activity / Category:</strong> ${cert.category || 'General'}</div>
                  <div class="detail-cell"><strong>Event Date:</strong> ${cert.eventDate || '—'}</div>
                </div>
              ` : ''}

              <!-- Scripture Banner -->
              ${cert.scriptureVerse ? `
                <div class="scripture-quote-banner">
                  ${cert.scriptureVerse}
                </div>
              ` : ''}
            </div>

            <!-- Footer: Signatures & Golden Cathedral Seal -->
            <div class="cert-footer">
              <div class="footer-left">
                <div class="cert-serial-tag">Serial No: <strong>${cert.certSerial}</strong></div>
                <div class="cert-issue-date">Issued On: ${cert.issueDate || new Date().toISOString().slice(0, 10)}</div>
                <div class="signature-line">
                  <div class="signer-name">${cert.signingAuthority || cert.officiatingPastor || churchConfig.seniorPastor}</div>
                  <div class="signer-title">Officiating Pastor / Superintendent</div>
                </div>
              </div>

              <!-- Golden Embossed Church Seal Placeholder -->
              <div class="golden-seal-container">
                <div class="golden-seal">
                  <div class="seal-inner-circle">
                    <span class="seal-cross">✟</span>
                    <span class="seal-text-top">OFFICIAL SEAL</span>
                    <span class="seal-text-bottom">GRACE CATHEDRAL</span>
                  </div>
                </div>
              </div>

              <div class="footer-right">
                <div class="signature-line">
                  <div class="signer-name">${churchConfig.seniorPastor}</div>
                  <div class="signer-title">Senior Pastor & Presiding Elder</div>
                  <div class="signer-sub">${churchConfig.churchName}</div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    `;
  };

  const executePrintJob = (certificates) => {
    soundFX?.playClickPop?.();
    const printWindow = window.open('', '_blank', 'width=1150,height=800');
    if (!printWindow) {
      alert('Please allow popups to open the Print Engine.');
      return;
    }

    const pagesHtml = certificates.map(cert => generateCertificateHtml(cert)).join('');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>GraceOS Official Certificates Print Engine</title>
          <meta charset="utf-8" />
          <style>
            @page {
              size: A4 landscape;
              margin: 6mm;
            }
            * {
              box-sizing: border-box;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            body {
              margin: 0;
              padding: 0;
              background: #f8fafc;
              font-family: 'Times New Roman', Times, serif;
              color: #0f172a;
            }
            
            /* Multi-page printable layout */
            .cert-page {
              width: 285mm;
              height: 198mm;
              margin: 0 auto 10mm auto;
              page-break-after: always;
              break-after: page;
              background: #ffffff;
              display: flex;
              align-items: center;
              justify-content: center;
              padding: 5mm;
              position: relative;
            }
            
            @media print {
              body { background: #ffffff; }
              .cert-page {
                width: 100vw;
                height: 100vh;
                margin: 0;
                padding: 4mm;
                page-break-after: always;
                break-after: page;
              }
            }

            .cert-border-outer {
              width: 100%;
              height: 100%;
              border: 5px double #b45309;
              padding: 4px;
              background: #fffdfa;
              position: relative;
            }
            .cert-border-inner {
              width: 100%;
              height: 100%;
              border: 1.5px solid #d97706;
              padding: 18px 24px 14px 24px;
              display: flex;
              flex-direction: column;
              justify-content: space-between;
              position: relative;
              background: radial-gradient(circle at center, #ffffff 60%, #fffbeb 100%);
            }

            .corner-ornament {
              position: absolute;
              font-size: 18px;
              color: #b45309;
              line-height: 1;
            }
            .top-left { top: 6px; left: 8px; }
            .top-right { top: 6px; right: 8px; }
            .bottom-left { bottom: 6px; left: 8px; }
            .bottom-right { bottom: 6px; right: 8px; }

            /* Header */
            .cert-header {
              text-align: center;
              margin-bottom: 4px;
            }
            .church-crest {
              display: flex;
              justify-content: center;
              margin-bottom: 2px;
            }
            .church-logo-img {
              max-height: 48px;
              object-fit: contain;
            }
            .church-crest-emblem {
              font-size: 28px;
              color: #b45309;
              line-height: 1;
            }
            .church-title {
              font-size: 22px;
              font-weight: 900;
              color: #1e3a8a;
              text-transform: uppercase;
              letter-spacing: 2px;
              margin: 2px 0;
            }
            .church-tagline {
              font-size: 11px;
              font-style: italic;
              color: #78350f;
              margin: 0;
            }
            .church-meta {
              font-size: 9px;
              color: #64748b;
              font-family: sans-serif;
              margin: 2px 0 0 0;
            }

            /* Title Ribbon */
            .cert-title-container {
              text-align: center;
              margin: 6px 0 8px 0;
            }
            .title-ribbon-line {
              height: 1px;
              background: linear-gradient(to right, transparent, #b45309, transparent);
              margin: 2px auto;
              width: 80%;
            }
            .cert-main-title {
              font-size: 20px;
              font-weight: 900;
              color: #92400e;
              text-transform: uppercase;
              letter-spacing: 2.5px;
              margin: 2px 0;
            }
            .cert-tamil-subtitle {
              font-size: 11px;
              font-weight: bold;
              color: #475569;
              font-family: sans-serif;
            }

            /* Body */
            .cert-body {
              text-align: center;
              flex: 1;
              display: flex;
              flex-direction: column;
              justify-content: center;
              padding: 2px 20px;
            }
            .cert-intro {
              font-size: 13px;
              font-style: italic;
              color: #475569;
              margin: 0 0 6px 0;
            }
            .recipient-name-wrap {
              margin: 4px 0 10px 0;
            }
            .recipient-name {
              font-size: 28px;
              font-weight: 900;
              color: #0f172a;
              text-decoration: underline;
              text-underline-offset: 6px;
              text-decoration-color: #d97706;
              letter-spacing: 1px;
              font-family: 'Georgia', serif;
            }
            .member-id-tag {
              font-size: 12px;
              font-family: monospace;
              color: #64748b;
              margin-left: 8px;
            }
            .cert-citation {
              font-size: 13px;
              line-height: 1.55;
              color: #334155;
              max-width: 85%;
              margin: 0 auto 8px auto;
              font-family: 'Georgia', serif;
            }

            /* Details Grid */
            .cert-details-grid {
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              gap: 4px 24px;
              max-width: 70%;
              margin: 6px auto;
              font-size: 12px;
              font-family: sans-serif;
              text-align: left;
              background: rgba(254, 243, 199, 0.4);
              padding: 6px 14px;
              border-radius: 6px;
              border: 1px dashed #fbbf24;
            }
            .detail-cell {
              color: #1e293b;
            }

            .event-hero-banner {
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 12px;
              margin: 4px auto 8px auto;
            }
            .event-name {
              font-size: 16px;
              font-weight: bold;
              color: #1e3a8a;
              font-family: sans-serif;
            }
            .award-pill-gold {
              background: linear-gradient(135deg, #f59e0b, #d97706);
              color: #ffffff;
              font-family: sans-serif;
              font-size: 12px;
              font-weight: 900;
              padding: 4px 14px;
              border-radius: 999px;
              box-shadow: 0 2px 4px rgba(0,0,0,0.15);
              text-transform: uppercase;
              letter-spacing: 1px;
            }
            .recommendation-box {
              font-size: 12px;
              font-family: sans-serif;
              background: #f1f5f9;
              padding: 6px 12px;
              border-radius: 6px;
              margin: 4px auto;
              max-width: 75%;
            }

            .scripture-quote-banner {
              font-size: 11px;
              font-style: italic;
              color: #92400e;
              margin: 8px auto 0 auto;
              max-width: 80%;
              border-top: 1px dashed #fde68a;
              border-bottom: 1px dashed #fde68a;
              padding: 4px 10px;
            }

            /* Footer */
            .cert-footer {
              display: flex;
              align-items: flex-end;
              justify-content: space-between;
              margin-top: 10px;
              padding-top: 6px;
              border-top: 1px solid #e2e8f0;
            }
            .footer-left {
              text-align: left;
              min-width: 220px;
            }
            .cert-serial-tag {
              font-size: 10px;
              font-family: monospace;
              color: #475569;
            }
            .cert-issue-date {
              font-size: 10px;
              font-family: sans-serif;
              color: #64748b;
              margin-bottom: 14px;
            }
            .footer-right {
              text-align: right;
              min-width: 220px;
            }
            .signature-line {
              border-top: 1px solid #0f172a;
              padding-top: 4px;
              display: inline-block;
              min-width: 180px;
            }
            .signer-name {
              font-size: 13px;
              font-weight: 900;
              color: #0f172a;
              font-family: 'Georgia', serif;
            }
            .signer-title {
              font-size: 9px;
              font-weight: bold;
              text-transform: uppercase;
              color: #475569;
              font-family: sans-serif;
            }
            .signer-sub {
              font-size: 8px;
              color: #64748b;
              font-family: sans-serif;
            }

            /* Golden Embossed Seal */
            .golden-seal-container {
              display: flex;
              align-items: center;
              justify-content: center;
            }
            .golden-seal {
              width: 76px;
              height: 76px;
              background: radial-gradient(circle, #fef08a 0%, #ca8a04 70%, #854d0e 100%);
              border-radius: 50%;
              padding: 3px;
              box-shadow: 0 4px 10px rgba(180, 83, 9, 0.35);
              display: flex;
              align-items: center;
              justify-content: center;
            }
            .seal-inner-circle {
              width: 100%;
              height: 100%;
              border: 1.5px dashed #ffffff;
              border-radius: 50%;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              color: #ffffff;
              text-shadow: 0 1px 2px rgba(0,0,0,0.5);
              text-align: center;
            }
            .seal-cross {
              font-size: 16px;
              line-height: 1;
            }
            .seal-text-top {
              font-size: 6.5px;
              font-weight: 900;
              letter-spacing: 0.5px;
              font-family: sans-serif;
            }
            .seal-text-bottom {
              font-size: 6px;
              font-weight: 900;
              letter-spacing: 0.5px;
              font-family: sans-serif;
            }
          </style>
        </head>
        <body>
          ${pagesHtml}
          <script>
            window.onload = function() {
              window.print();
              setTimeout(() => { window.close(); }, 800);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // ── Print Single Certificate ────────────────────────────────────────────────
  const handlePrintSingle = () => {
    if (!singleForm.recipientName.trim()) {
      showToast('⚠️ Please specify recipient full name.');
      return;
    }

    const certSerial = getNextSerialNo();
    const certRecord = {
      certSerial,
      type: selectedCertType,
      recipientName: singleForm.recipientName.trim(),
      memberId: singleForm.memberId || '',
      eventName: selectedCertType === 'EVENT_APPRECIATION' ? singleForm.eventName : '',
      award: selectedCertType === 'EVENT_APPRECIATION' ? singleForm.award : '',
      category: selectedCertType === 'EVENT_APPRECIATION' ? singleForm.category : '',
      dob: singleForm.dob,
      gender: singleForm.gender,
      fatherOrSpouseName: singleForm.fatherOrSpouseName,
      fatherName: singleForm.fatherName,
      motherName: singleForm.motherName,
      baptismDate: singleForm.baptismDate,
      baptismLocation: singleForm.baptismLocation,
      dedicationDate: singleForm.dedicationDate,
      officiatingPastor: singleForm.officiatingPastor,
      scriptureVerse: singleForm.scriptureVerse,
      memberSince: singleForm.memberSince,
      destination: singleForm.destination,
      purpose: singleForm.purpose,
      issueDate: singleForm.issueDate,
      seniorPastor: singleForm.seniorPastor,
      signingAuthority: singleForm.signingAuthority,
      issuedBy: session?.username || 'Senior Pastor',
      timestamp: new Date().toISOString()
    };

    // Save to Vault / LocalStorage Register
    const updatedHistory = [certRecord, ...issuedCertificates];
    setIssuedCertificates(updatedHistory);
    localStorage.setItem('graceos_issued_certificates', JSON.stringify(updatedHistory));
    setVaultData('graceos_issued_certificates', updatedHistory, false);

    // Audit Log
    logAuditEvent(
      'CERTIFICATE_ISSUED',
      `Issued ${selectedCertType} Certificate (${certSerial}) to ${certRecord.recipientName}`,
      session?.username || 'Staff',
      'INFO'
    );

    executePrintJob([certRecord]);
    showToast(`✓ Certificate ${certSerial} dispatched to Print Engine!`);
  };

  // ── Print Bulk Batch ────────────────────────────────────────────────────────
  const handlePrintBulk = () => {
    if (selectedRecipientIds.size === 0) {
      showToast('⚠️ Please select at least one member or child to generate certificates.');
      return;
    }

    const selectedMembers = membersList.filter(m => selectedRecipientIds.has(m.memberId));
    const batchRecords = [];

    selectedMembers.forEach(m => {
      const certSerial = getNextSerialNo();
      const overrides = bulkOverrides[m.memberId] || {};

      const record = {
        certSerial,
        type: bulkEventConfig.certType,
        recipientName: m.name,
        memberId: m.memberId,
        eventName: bulkEventConfig.eventName,
        category: overrides.category || bulkEventConfig.defaultCategory,
        award: overrides.award || bulkEventConfig.defaultAward,
        dob: m.dob || '',
        gender: m.gender || '',
        fatherOrSpouseName: m.fatherName || m.spouseName || '',
        fatherName: m.fatherName || '',
        motherName: m.motherName || '',
        baptismDate: m.baptismDate || bulkEventConfig.eventDate,
        baptismLocation: churchConfig.address,
        dedicationDate: bulkEventConfig.eventDate,
        officiatingPastor: bulkEventConfig.officiatingPastor,
        scriptureVerse: bulkEventConfig.scriptureVerse,
        eventDate: bulkEventConfig.eventDate,
        issueDate: new Date().toISOString().slice(0, 10),
        signingAuthority: bulkEventConfig.signingAuthority,
        seniorPastor: churchConfig.seniorPastor,
        issuedBy: session?.username || 'Senior Pastor',
        timestamp: new Date().toISOString()
      };

      batchRecords.push(record);
    });

    // Save all to registry
    const updatedHistory = [...batchRecords, ...issuedCertificates];
    setIssuedCertificates(updatedHistory);
    localStorage.setItem('graceos_issued_certificates', JSON.stringify(updatedHistory));
    setVaultData('graceos_issued_certificates', updatedHistory, false);

    // Audit Log
    logAuditEvent(
      'CERTIFICATE_BULK_PRINT',
      `Batch generated ${batchRecords.length} ${bulkEventConfig.certType} certificates for "${bulkEventConfig.eventName}"`,
      session?.username || 'Staff',
      'INFO'
    );

    executePrintJob(batchRecords);
    showToast(`✓ Dispatched ${batchRecords.length} Certificates to Bulk Print Engine!`);
  };

  // ── Re-Print from History ───────────────────────────────────────────────────
  const handleReprintFromHistory = (cert) => {
    executePrintJob([cert]);
    showToast(`Re-printing duplicate of ${cert.certSerial}...`);
  };

  const handleDeleteHistory = (certSerial) => {
    const next = issuedCertificates.filter(c => c.certSerial !== certSerial);
    setIssuedCertificates(next);
    localStorage.setItem('graceos_issued_certificates', JSON.stringify(next));
    setVaultData('graceos_issued_certificates', next, false);
    showToast(`Deleted ${certSerial} from history.`);
  };

  const filteredHistory = useMemo(() => {
    if (!historySearch.trim()) return issuedCertificates;
    const q = historySearch.toLowerCase();
    return issuedCertificates.filter(c => 
      c.certSerial.toLowerCase().includes(q) ||
      c.recipientName.toLowerCase().includes(q) ||
      (c.eventName && c.eventName.toLowerCase().includes(q)) ||
      c.type.toLowerCase().includes(q)
    );
  }, [issuedCertificates, historySearch]);

  return (
    <div className="space-y-6 select-none animate-in fade-in duration-300">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs px-4 py-2.5 rounded-xl flex items-center gap-2 backdrop-blur-md shadow-2xl animate-in fade-in">
          <CheckCircle2 size={16} />
          <span className="font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Top Studio Control Bar */}
      <div className="win11-card p-5 rounded-3xl border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
              <Sparkles size={11} className="text-indigo-400" />
              Dynamic Certificate Studio &amp; Multi-Page Print Engine
            </span>
          </div>
          <h3 className="text-lg font-black text-white flex items-center gap-2">
            <Award className="text-amber-400" size={20} />
            <span>Ecclesiastical Sacraments &amp; Merit Certificates</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Auto-fill from church database, generate multi-page print batches for church events, or issue official sacrament attestations.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Single vs. Bulk Mode Switcher */}
          <div className="flex items-center p-1 bg-black/40 border border-white/10 rounded-2xl">
            <button
              type="button"
              onClick={() => { setStudioMode('single'); soundFX?.playClickPop?.(); }}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                studioMode === 'single'
                  ? 'bg-gradient-to-r from-amber-500 to-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <FileText size={13} />
              <span>Single Mode</span>
            </button>
            <button
              type="button"
              onClick={() => { setStudioMode('bulk'); soundFX?.playClickPop?.(); }}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                studioMode === 'bulk'
                  ? 'bg-gradient-to-r from-amber-500 to-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers size={13} />
              <span>Bulk Mode (Batch)</span>
            </button>
          </div>

          {/* History Drawer Trigger */}
          <button
            type="button"
            onClick={() => setShowHistoryModal(true)}
            className="px-3.5 py-2 bg-slate-800/80 hover:bg-slate-700 text-cyan-300 border border-white/10 rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5 cursor-pointer transition"
          >
            <History size={14} />
            <span>History ({issuedCertificates.length})</span>
          </button>
        </div>
      </div>

      {/* ── MODE 1: SINGLE CERTIFICATE GENERATOR ───────────────────────────────── */}
      {studioMode === 'single' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left Form Editor (7 cols) */}
          <div className="lg:col-span-7 space-y-5">
            
            {/* 4 Certificate Type Selectors */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {CERTIFICATE_TYPES.map(t => {
                const Icon = t.icon;
                const isSelected = selectedCertType === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleTypeChange(t.id)}
                    className={`p-3 rounded-2xl border text-left transition cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? `bg-slate-800/90 border-amber-400/80 shadow-lg shadow-amber-500/10`
                        : `bg-slate-900/40 border-white/5 hover:border-white/15 text-slate-400`
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Icon size={16} className={isSelected ? t.accentText : 'text-slate-500'} />
                      {isSelected && <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>}
                    </div>
                    <div className={`text-xs font-bold mt-2 ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                      {t.name.split(' ')[0]} {t.name.split(' ')[1] || ''}
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono mt-0.5 truncate">{t.tamilName}</span>
                  </button>
                );
              })}
            </div>

            {/* Member Database Auto-Fill Search Bar */}
            <div className="win11-card p-4 rounded-2xl border border-white/10 relative" ref={dropdownRef}>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <UserPlus size={14} className="text-cyan-400" />
                  <span>Auto-Fill from Church Member Database ({membersList.length} souls)</span>
                </label>
                <span className="text-[10px] text-slate-400">Search member or child</span>
              </div>

              <div className="relative">
                <input
                  type="text"
                  value={searchMemberQuery}
                  onChange={(e) => {
                    setSearchMemberQuery(e.target.value);
                    setIsMemberDropdownOpen(true);
                  }}
                  onFocus={() => setIsMemberDropdownOpen(true)}
                  placeholder="Type name, family ID, or member ID (e.g., Samuel, FAM-101)..."
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 pl-9 font-medium"
                />
                <Search size={14} className="absolute left-3 top-3 text-slate-400" />
                {searchMemberQuery && (
                  <button
                    type="button"
                    onClick={() => { setSearchMemberQuery(''); setIsMemberDropdownOpen(false); }}
                    className="absolute right-3 top-3 text-slate-500 hover:text-white"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              {/* Autocomplete Dropdown */}
              {isMemberDropdownOpen && (
                <div className="absolute left-0 right-0 top-full mt-2 bg-slate-900 border border-white/15 rounded-2xl shadow-2xl z-40 max-h-60 overflow-y-auto p-1.5 space-y-1 animate-in fade-in">
                  {filteredSearchMembers.length === 0 ? (
                    <div className="p-3 text-center text-xs text-slate-500 font-mono">No matching church member found.</div>
                  ) : (
                    filteredSearchMembers.map(m => (
                      <div
                        key={m.memberId}
                        onClick={() => handleSelectMemberAutoFill(m)}
                        className="p-2.5 rounded-xl hover:bg-slate-800 transition cursor-pointer flex items-center justify-between text-xs text-slate-200"
                      >
                        <div>
                          <div className="font-bold text-white flex items-center gap-1.5">
                            <span>{m.name}</span>
                            <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 px-1.5 py-0.5 rounded">
                              {m.memberId}
                            </span>
                            {m.isChild && (
                              <span className="text-[9px] bg-rose-500/20 text-rose-300 px-1.5 py-0.5 rounded font-bold">Child</span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            {m.familyName} • {m.roleInFamily} • {m.dob ? `DOB: ${m.dob}` : ''} {m.baptismDate ? `• Baptized: ${m.baptismDate}` : ''}
                          </div>
                        </div>
                        <div className="text-[11px] font-bold text-cyan-400 hover:underline shrink-0">Select ➔</div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Dynamic Form Editor by Type */}
            <div className="win11-card p-6 rounded-3xl border border-white/10 space-y-4">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider border-b border-white/10 pb-3 flex items-center gap-2">
                <FileText size={14} className="text-amber-400" />
                <span>Certificate Parameters &amp; Details</span>
              </h4>

              {/* Shared Core Field: Recipient Name & Member ID */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="text-[11px] font-semibold text-slate-300">Recipient Full Name *</label>
                  <input
                    type="text"
                    value={singleForm.recipientName}
                    onChange={(e) => setSingleForm({ ...singleForm, recipientName: e.target.value })}
                    placeholder="e.g., Bro. Jonathan David"
                    className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400 font-bold"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-300">Member ID</label>
                  <input
                    type="text"
                    value={singleForm.memberId}
                    onChange={(e) => setSingleForm({ ...singleForm, memberId: e.target.value })}
                    placeholder="FAM-101-H"
                    className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
                  />
                </div>
              </div>

              {/* Specific Fields for WATER BAPTISM */}
              {selectedCertType === 'WATER_BAPTISM' && (
                <div className="space-y-3 pt-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-300">Date of Birth</label>
                      <input
                        type="date"
                        value={singleForm.dob}
                        onChange={(e) => setSingleForm({ ...singleForm, dob: e.target.value })}
                        className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-300">Father / Spouse Name</label>
                      <input
                        type="text"
                        value={singleForm.fatherOrSpouseName}
                        onChange={(e) => setSingleForm({ ...singleForm, fatherOrSpouseName: e.target.value })}
                        placeholder="Father or Husband name"
                        className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-300">Baptism Date *</label>
                      <input
                        type="date"
                        value={singleForm.baptismDate}
                        onChange={(e) => setSingleForm({ ...singleForm, baptismDate: e.target.value })}
                        className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-300">Baptism Location / Church</label>
                      <input
                        type="text"
                        value={singleForm.baptismLocation}
                        onChange={(e) => setSingleForm({ ...singleForm, baptismLocation: e.target.value })}
                        placeholder="Grace Cathedral Main Sanctuary"
                        className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-300">Officiating Pastor Name</label>
                    <input
                      type="text"
                      value={singleForm.officiatingPastor}
                      onChange={(e) => setSingleForm({ ...singleForm, officiatingPastor: e.target.value })}
                      className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>
              )}

              {/* Specific Fields for CHILD DEDICATION */}
              {selectedCertType === 'CHILD_DEDICATION' && (
                <div className="space-y-3 pt-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-300">Child's Date of Birth *</label>
                      <input
                        type="date"
                        value={singleForm.dob}
                        onChange={(e) => setSingleForm({ ...singleForm, dob: e.target.value })}
                        className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-300">Gender</label>
                      <select
                        value={singleForm.gender}
                        onChange={(e) => setSingleForm({ ...singleForm, gender: e.target.value })}
                        className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none cursor-pointer"
                      >
                        <option value="Male">Male (Boy)</option>
                        <option value="Female">Female (Girl)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-300">Father's Name</label>
                      <input
                        type="text"
                        value={singleForm.fatherName}
                        onChange={(e) => setSingleForm({ ...singleForm, fatherName: e.target.value })}
                        placeholder="Father's full name"
                        className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-300">Mother's Name</label>
                      <input
                        type="text"
                        value={singleForm.motherName}
                        onChange={(e) => setSingleForm({ ...singleForm, motherName: e.target.value })}
                        placeholder="Mother's full name"
                        className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-300">Dedication Date *</label>
                      <input
                        type="date"
                        value={singleForm.dedicationDate}
                        onChange={(e) => setSingleForm({ ...singleForm, dedicationDate: e.target.value })}
                        className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-300">Officiating Pastor</label>
                      <input
                        type="text"
                        value={singleForm.officiatingPastor}
                        onChange={(e) => setSingleForm({ ...singleForm, officiatingPastor: e.target.value })}
                        className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Specific Fields for PASTORAL RECOMMENDATION */}
              {selectedCertType === 'PASTORAL_RECOMMENDATION' && (
                <div className="space-y-3 pt-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-300">Member Since (Year)</label>
                      <input
                        type="text"
                        value={singleForm.memberSince}
                        onChange={(e) => setSingleForm({ ...singleForm, memberSince: e.target.value })}
                        placeholder="e.g., 2018"
                        className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-300">Destination City / Church / Institute *</label>
                      <input
                        type="text"
                        value={singleForm.destination}
                        onChange={(e) => setSingleForm({ ...singleForm, destination: e.target.value })}
                        placeholder="e.g., Grace Church, Bangalore"
                        className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-300">Purpose / Remarks</label>
                    <textarea
                      rows={2}
                      value={singleForm.purpose}
                      onChange={(e) => setSingleForm({ ...singleForm, purpose: e.target.value })}
                      placeholder="Relocation & Church Membership Transfer, Educational Verification, etc."
                      className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400 resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-300">Issue Date</label>
                      <input
                        type="date"
                        value={singleForm.issueDate}
                        onChange={(e) => setSingleForm({ ...singleForm, issueDate: e.target.value })}
                        className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-300">Senior Pastor Name</label>
                      <input
                        type="text"
                        value={singleForm.seniorPastor}
                        onChange={(e) => setSingleForm({ ...singleForm, seniorPastor: e.target.value })}
                        className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Specific Fields for EVENT & COMPETITION APPRECIATION */}
              {selectedCertType === 'EVENT_APPRECIATION' && (
                <div className="space-y-3 pt-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-300">Event / Program Name *</label>
                      <input
                        type="text"
                        value={singleForm.eventName}
                        onChange={(e) => setSingleForm({ ...singleForm, eventName: e.target.value })}
                        placeholder="Christmas Carols & Dance Festival 2026"
                        className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400 font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-300">Category / Activity</label>
                      <input
                        type="text"
                        value={singleForm.category}
                        onChange={(e) => setSingleForm({ ...singleForm, category: e.target.value })}
                        placeholder="Group Dance, Bible Quiz, Singing, VBS Attendance"
                        className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-300">Award / Position *</label>
                      <select
                        value={singleForm.award}
                        onChange={(e) => setSingleForm({ ...singleForm, award: e.target.value })}
                        className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-amber-300 font-bold focus:outline-none cursor-pointer"
                      >
                        {AWARD_TIERS.map(a => (
                          <option key={a} value={a}>{a}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-300">Event Date</label>
                      <input
                        type="date"
                        value={singleForm.eventDate}
                        onChange={(e) => setSingleForm({ ...singleForm, eventDate: e.target.value })}
                        className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-300">Signing Authority Line</label>
                    <input
                      type="text"
                      value={singleForm.signingAuthority}
                      onChange={(e) => setSingleForm({ ...singleForm, signingAuthority: e.target.value })}
                      placeholder="Senior Pastor & Sunday School Superintendent"
                      className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>
              )}

              {/* Scripture Verse Selector */}
              <div className="pt-2">
                <label className="text-[11px] font-semibold text-slate-300 flex items-center justify-between">
                  <span>Scripture Verse Endorsement</span>
                  <span className="text-[10px] text-amber-400 font-normal">Holy Bible Inscription</span>
                </label>
                <select
                  value={singleForm.scriptureVerse}
                  onChange={(e) => setSingleForm({ ...singleForm, scriptureVerse: e.target.value })}
                  className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-slate-200 focus:outline-none cursor-pointer"
                >
                  {(SCRIPTURE_OPTIONS[selectedCertType] || []).map((s, idx) => (
                    <option key={idx} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 flex items-center gap-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={handlePrintSingle}
                  className="flex-1 py-3 bg-gradient-to-r from-amber-500 to-indigo-600 hover:from-amber-400 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition cursor-pointer active:scale-95"
                >
                  <Printer size={16} />
                  <span>Print / Save Certificate as PDF</span>
                </button>
              </div>

            </div>

          </div>

          {/* Right Live Visual Certificate Preview (5 cols) */}
          <div className="lg:col-span-5 space-y-3 sticky top-4">
            <div className="flex items-center justify-between text-xs font-bold text-slate-400 px-1">
              <span className="flex items-center gap-1.5 text-white">
                <Eye size={14} className="text-amber-400" />
                Live A4 Landscape Preview
              </span>
              <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded">
                High-Resolution Frame
              </span>
            </div>

            {/* Scaled Preview Frame */}
            <div className="bg-slate-950 p-4 rounded-3xl border border-white/10 shadow-2xl overflow-hidden flex items-center justify-center">
              <div className="w-full aspect-[297/210] bg-white rounded-lg shadow-xl p-3 flex flex-col justify-between select-text text-slate-900 border-2 border-amber-600/40 relative overflow-hidden font-serif scale-[0.98]">
                
                {/* Border Frame */}
                <div className="w-full h-full border border-amber-600/60 p-2.5 flex flex-col justify-between relative bg-gradient-to-b from-amber-50/40 via-white to-amber-50/30">
                  
                  {/* Church Header Preview */}
                  <div className="text-center">
                    <div className="text-amber-800 text-[10px] font-bold">✟</div>
                    <div className="text-[11px] font-black uppercase text-blue-950 tracking-wider leading-none">
                      {churchConfig.churchName}
                    </div>
                    <div className="text-[8px] text-amber-900 italic font-serif">
                      {churchConfig.motto}
                    </div>
                  </div>

                  {/* Title Preview */}
                  <div className="text-center my-1">
                    <div className="h-[0.5px] bg-amber-600/30 w-3/4 mx-auto"></div>
                    <div className="text-[10px] font-black uppercase text-amber-900 tracking-widest mt-0.5 leading-tight">
                      {CERTIFICATE_TYPES.find(t => t.id === selectedCertType)?.name}
                    </div>
                    <div className="text-[7px] text-slate-500 font-sans">
                      {CERTIFICATE_TYPES.find(t => t.id === selectedCertType)?.tamilName}
                    </div>
                  </div>

                  {/* Body Preview */}
                  <div className="text-center flex-1 flex flex-col justify-center px-2">
                    <div className="text-[8px] italic text-slate-600">This is to solemnly certify that</div>
                    <div className="text-[14px] font-black text-slate-950 underline decoration-amber-500 underline-offset-2 my-0.5 font-serif">
                      {singleForm.recipientName || 'Recipient Full Name'}
                    </div>

                    {selectedCertType === 'WATER_BAPTISM' && (
                      <div className="text-[7.5px] text-slate-700 leading-tight">
                        Was publicly baptized by water immersion in confession of faith on <strong>{singleForm.baptismDate}</strong>.
                      </div>
                    )}

                    {selectedCertType === 'CHILD_DEDICATION' && (
                      <div className="text-[7.5px] text-slate-700 leading-tight">
                        Was solemnly dedicated to the Lord Jesus Christ before the congregation on <strong>{singleForm.dedicationDate}</strong>.
                      </div>
                    )}

                    {selectedCertType === 'PASTORAL_RECOMMENDATION' && (
                      <div className="text-[7.5px] text-slate-700 leading-tight">
                        Active communicant member recommended with full confidence to: <strong>{singleForm.destination}</strong>.
                      </div>
                    )}

                    {selectedCertType === 'EVENT_APPRECIATION' && (
                      <div className="text-[7.5px] text-slate-700 leading-tight">
                        Excellence award in <strong>{singleForm.eventName}</strong> — <span className="text-amber-800 font-bold uppercase">{singleForm.award}</span>
                      </div>
                    )}

                    {singleForm.scriptureVerse && (
                      <div className="text-[6.5px] italic text-amber-900 mt-1 line-clamp-1 border-t border-b border-amber-200/60 py-0.5">
                        {singleForm.scriptureVerse}
                      </div>
                    )}
                  </div>

                  {/* Footer Signatures Preview */}
                  <div className="flex items-end justify-between pt-1 border-t border-slate-200 text-[6.5px] text-slate-600 font-sans">
                    <div>
                      <div className="font-mono text-[6px]">Serial: CERT-2026-XXXX</div>
                      <div className="border-t border-slate-900 pt-0.5 mt-2 font-bold font-serif text-slate-900 text-[7px]">
                        {singleForm.officiatingPastor || churchConfig.seniorPastor}
                      </div>
                      <div>Officiating Pastor</div>
                    </div>

                    {/* Seal */}
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-600 to-yellow-300 p-0.5 flex items-center justify-center text-white shadow-sm">
                      <div className="w-full h-full rounded-full border border-dashed border-white flex flex-col items-center justify-center text-[5px] font-bold leading-none">
                        <span>✟</span>
                        <span>SEAL</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="border-t border-slate-900 pt-0.5 mt-3 font-bold font-serif text-slate-900 text-[7px]">
                        {churchConfig.seniorPastor}
                      </div>
                      <div>Senior Pastor</div>
                    </div>
                  </div>

                </div>

              </div>
            </div>

            <div className="text-[11px] text-slate-400 text-center font-mono">
              Designed for standard 297mm × 210mm A4 Heavyweight / Parchment Paper
            </div>
          </div>

        </div>
      )}

      {/* ── MODE 2: BULK CERTIFICATE GENERATOR (MULTI-MEMBER / KIDS BATCH) ───── */}
      {studioMode === 'bulk' && (
        <div className="space-y-6 animate-in fade-in">
          
          {/* Top Event Configuration Card */}
          <div className="win11-card p-6 rounded-3xl border border-white/10 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
              <div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Layers size={14} className="text-amber-400" />
                  <span>Batch Event Setup &amp; Default Award Configuration</span>
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Configure the church program parameters. All selected members will receive personalized certificates generated simultaneously.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-mono bg-amber-500/15 text-amber-300 px-3 py-1.5 rounded-xl border border-amber-500/30 font-bold">
                  {selectedRecipientIds.size} Recipients Queued
                </span>
                <button
                  type="button"
                  onClick={handlePrintBulk}
                  disabled={selectedRecipientIds.size === 0}
                  className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-indigo-600 hover:from-amber-400 text-white rounded-xl text-xs font-bold shadow-lg shadow-amber-500/25 flex items-center gap-2 transition cursor-pointer disabled:opacity-40"
                >
                  <Printer size={15} />
                  <span>Print All {selectedRecipientIds.size} Certificates as PDF</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-300">Certificate Template *</label>
                <select
                  value={bulkEventConfig.certType}
                  onChange={(e) => setBulkEventConfig({ 
                    ...bulkEventConfig, 
                    certType: e.target.value,
                    scriptureVerse: SCRIPTURE_OPTIONS[e.target.value]?.[0] || ''
                  })}
                  className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold focus:outline-none cursor-pointer"
                >
                  {CERTIFICATE_TYPES.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="text-[11px] font-semibold text-slate-300">Program / Event Name *</label>
                <input
                  type="text"
                  value={bulkEventConfig.eventName}
                  onChange={(e) => setBulkEventConfig({ ...bulkEventConfig, eventName: e.target.value })}
                  placeholder="e.g., Annual VBS or Sunday School Competition 2026"
                  className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-bold focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-300">Event Date</label>
                <input
                  type="date"
                  value={bulkEventConfig.eventDate}
                  onChange={(e) => setBulkEventConfig({ ...bulkEventConfig, eventDate: e.target.value })}
                  className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-300">Default Category / Activity</label>
                <input
                  type="text"
                  value={bulkEventConfig.defaultCategory}
                  onChange={(e) => setBulkEventConfig({ ...bulkEventConfig, defaultCategory: e.target.value })}
                  placeholder="Scripture Memory / Group Dance"
                  className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-300">Default Award / Position</label>
                <select
                  value={bulkEventConfig.defaultAward}
                  onChange={(e) => setBulkEventConfig({ ...bulkEventConfig, defaultAward: e.target.value })}
                  className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-amber-300 font-bold focus:outline-none cursor-pointer"
                >
                  {AWARD_TIERS.map(a => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-300">Signing Authority Line</label>
                <input
                  type="text"
                  value={bulkEventConfig.signingAuthority}
                  onChange={(e) => setBulkEventConfig({ ...bulkEventConfig, signingAuthority: e.target.value })}
                  placeholder="Senior Pastor & Sunday School Director"
                  className="w-full mt-1 bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>
          </div>

          {/* Member Selection Workspace: Checklist on Left + Preview List on Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Filter & Selection Checklist (6 cols) */}
            <div className="lg:col-span-6 win11-card p-5 rounded-3xl border border-white/10 space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Users size={14} className="text-cyan-400" />
                  <span>Select Recipients ({filteredBulkMembers.length})</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSelectAllFiltered}
                    className="text-[11px] font-bold text-cyan-400 hover:text-cyan-300 transition cursor-pointer"
                  >
                    Select All Filtered
                  </button>
                  <span className="text-slate-600">|</span>
                  <button
                    type="button"
                    onClick={handleClearSelection}
                    className="text-[11px] font-bold text-slate-400 hover:text-white transition cursor-pointer"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              {/* Quick Filter Chips */}
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'ALL', label: 'All Believers' },
                  { id: 'CHILDREN', label: 'Children & Youth (<18 yrs)' },
                  { id: 'HEADS', label: 'Family Heads' },
                  { id: 'BAPTIZED', label: 'Baptized Members' },
                ].map(chip => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setBulkFilterChip(chip.id)}
                    className={`px-3 py-1 rounded-xl text-xs font-bold transition cursor-pointer ${
                      bulkFilterChip === chip.id
                        ? 'bg-cyan-500 text-slate-950 shadow-md font-black'
                        : 'bg-black/30 border border-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>

              {/* Search in Bulk list */}
              <div className="relative">
                <input
                  type="text"
                  value={bulkSearchQuery}
                  onChange={(e) => setBulkSearchQuery(e.target.value)}
                  placeholder="Filter by member name, family, ID..."
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400 pl-8"
                />
                <Search size={13} className="absolute left-2.5 top-2.5 text-slate-400" />
              </div>

              {/* Scrollable Recipients Checklist */}
              <div className="space-y-1.5 max-h-[380px] overflow-y-auto pr-1">
                {filteredBulkMembers.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-500 font-mono">No records match the current filter.</div>
                ) : (
                  filteredBulkMembers.map(m => {
                    const isChecked = selectedRecipientIds.has(m.memberId);
                    return (
                      <div
                        key={m.memberId}
                        onClick={() => handleToggleRecipient(m.memberId)}
                        className={`p-3 rounded-2xl border transition cursor-pointer flex items-center justify-between gap-3 ${
                          isChecked
                            ? 'bg-amber-500/15 border-amber-500/40 text-white'
                            : 'bg-black/30 border-white/5 hover:border-white/15 text-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {isChecked ? (
                            <CheckSquare size={17} className="text-amber-400 shrink-0" />
                          ) : (
                            <Square size={17} className="text-slate-500 shrink-0" />
                          )}
                          <div className="min-w-0">
                            <div className="text-xs font-bold truncate flex items-center gap-1.5">
                              <span>{m.name}</span>
                              {m.isChild && (
                                <span className="text-[9px] px-1.5 py-0.2 bg-rose-500/20 text-rose-300 rounded font-bold">Child</span>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-400 truncate">
                              {m.familyName} • {m.roleInFamily} {m.age ? `• ${m.age} yrs` : ''}
                            </div>
                          </div>
                        </div>

                        <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded shrink-0">
                          {m.memberId}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Selected Queue with Per-Recipient Award Override (6 cols) */}
            <div className="lg:col-span-6 win11-card p-5 rounded-3xl border border-white/10 space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Award size={14} className="text-amber-400" />
                  <span>Selected Queue &amp; Custom Positions ({selectedRecipientIds.size})</span>
                </div>
                <span className="text-[11px] text-slate-400">Customise per-kid award if needed</span>
              </div>

              {selectedRecipientIds.size === 0 ? (
                <div className="p-12 text-center space-y-2 border border-dashed border-white/10 rounded-2xl">
                  <Users size={32} className="mx-auto text-slate-600" />
                  <div className="text-xs text-slate-400 font-bold">No members selected yet.</div>
                  <p className="text-[11px] text-slate-500">
                    Check members or children on the left list to queue them for batch certificate generation.
                  </p>
                </div>
              ) : (
                <div className="space-y-2 max-h-[440px] overflow-y-auto pr-1">
                  {membersList.filter(m => selectedRecipientIds.has(m.memberId)).map(m => {
                    const override = bulkOverrides[m.memberId] || {};
                    const currentAward = override.award || bulkEventConfig.defaultAward;

                    return (
                      <div key={m.memberId} className="p-3 bg-black/40 border border-white/5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">{m.name}</div>
                          <div className="text-[10px] text-slate-400">{m.familyName} • {m.memberId}</div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <select
                            value={currentAward}
                            onChange={(e) => {
                              setBulkOverrides(prev => ({
                                ...prev,
                                [m.memberId]: { ...prev[m.memberId], award: e.target.value }
                              }));
                            }}
                            className="bg-slate-900 border border-white/15 rounded-xl px-2.5 py-1 text-xs text-amber-300 font-bold focus:outline-none cursor-pointer"
                          >
                            {AWARD_TIERS.map(a => (
                              <option key={a} value={a}>{a}</option>
                            ))}
                          </select>

                          <button
                            type="button"
                            onClick={() => handleToggleRecipient(m.memberId)}
                            className="p-1 text-slate-500 hover:text-rose-400 transition cursor-pointer"
                            title="Remove from batch"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {selectedRecipientIds.size > 0 && (
                <div className="pt-2 border-t border-white/10 flex items-center justify-between">
                  <span className="text-xs text-slate-400">Ready to print {selectedRecipientIds.size} high-res A4 pages</span>
                  <button
                    type="button"
                    onClick={handlePrintBulk}
                    className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-indigo-600 hover:from-amber-400 text-white font-bold text-xs rounded-xl shadow-lg flex items-center gap-2 cursor-pointer transition active:scale-95"
                  >
                    <Printer size={14} />
                    <span>Launch Multi-Page Print Engine</span>
                  </button>
                </div>
              )}
            </div>

          </div>

        </div>
      )}

      {/* ── ISSUED CERTIFICATES AUDIT REGISTER MODAL ───────────────────────────── */}
      {showHistoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-4xl bg-slate-900 border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-white/10 flex items-center justify-between bg-black/30">
              <div className="flex items-center gap-2">
                <History size={18} className="text-cyan-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Issued Certificate Registry &amp; Audit Trail ({issuedCertificates.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowHistoryModal(false)}
                className="text-slate-400 hover:text-white transition p-1 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Search filter in history */}
            <div className="p-4 bg-slate-950/60 border-b border-white/5">
              <div className="relative">
                <input
                  type="text"
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  placeholder="Search past certificates by serial number, recipient name, or event..."
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400 pl-9"
                />
                <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
              </div>
            </div>

            {/* History Table */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {filteredHistory.length === 0 ? (
                <div className="p-12 text-center text-xs text-slate-500 font-mono">No certificate records found in local registry.</div>
              ) : (
                filteredHistory.map(cert => (
                  <div
                    key={cert.certSerial}
                    className="p-3.5 rounded-2xl bg-black/30 border border-white/5 hover:border-white/15 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-black text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                          {cert.certSerial}
                        </span>
                        <span className="font-bold text-xs text-white">{cert.recipientName}</span>
                        {cert.memberId && (
                          <span className="text-[10px] font-mono text-slate-400">({cert.memberId})</span>
                        )}
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 font-semibold border border-indigo-500/30">
                          {CERTIFICATE_TYPES.find(t => t.id === cert.type)?.name.split(' ')[0] || cert.type}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1 flex flex-wrap items-center gap-3">
                        <span>Issued: {cert.issueDate || '—'}</span>
                        {cert.eventName && <span>Event: <strong>{cert.eventName}</strong></span>}
                        {cert.award && <span>Award: <strong className="text-amber-300">{cert.award}</strong></span>}
                        <span>Issued By: {cert.issuedBy}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleReprintFromHistory(cert)}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-bold rounded-xl border border-white/10 flex items-center gap-1.5 cursor-pointer transition"
                      >
                        <Printer size={13} />
                        <span>Re-Print</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteHistory(cert.certSerial)}
                        className="p-1.5 text-slate-500 hover:text-rose-400 transition cursor-pointer"
                        title="Delete record"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="p-4 border-t border-white/10 bg-black/40 text-right">
              <button
                type="button"
                onClick={() => setShowHistoryModal(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold border border-white/10 cursor-pointer"
              >
                Close Registry
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
