// src/components/settings/system/LanguageRegionTab.jsx
import React, { useState } from 'react';
import { Globe, Save, CheckCircle2, Languages, RefreshCw, Compass, ArrowRightLeft, DollarSign, Calendar } from 'lucide-react';
import { soundFX } from '../../../utils/audioEngine';
import { COUNTRIES, SUPPORTED_LANGUAGES, getCountryConfig, getLanguagesForCountry, isRTL } from '../../../i18n/localeConfig';
import { useTranslation } from '../../../context/LanguageContext';

export default function LanguageRegionTab({ onTriggerSuccess }) {
  const {
    t,
    country: currentCountryCode,
    language: currentLanguageCode,
    countryConfig,
    dir,
    setCountry,
    setLanguage,
    formatCurrency,
    formatDate
  } = useTranslation();

  const [internalToast, showInternalToast] = useState('');
  const [selectedCountryCode, setSelectedCountryCode] = useState(currentCountryCode || 'IN');
  const [selectedLanguageCode, setSelectedLanguageCode] = useState(currentLanguageCode || 'en');

  const selectedCountryMeta = getCountryConfig(selectedCountryCode);
  const availableLanguages = getLanguagesForCountry(selectedCountryCode);
  const selectedIsRTL = isRTL(selectedLanguageCode);

  const showToast = (msg) => {
    showInternalToast(msg);
    if (typeof onTriggerSuccess === 'function') onTriggerSuccess(msg);
    setTimeout(() => showInternalToast(''), 3500);
  };

  const handleCountrySelect = (cCode) => {
    setSelectedCountryCode(cCode);
    const targetMeta = getCountryConfig(cCode);
    const validLangs = targetMeta.languages || [];
    let nextLang = selectedLanguageCode;
    if (!validLangs.includes(nextLang)) {
      nextLang = targetMeta.defaultLanguage || validLangs[0] || 'en';
      setSelectedLanguageCode(nextLang);
    }
    soundFX?.playClickPop?.();
    showToast(`Selected ${targetMeta.flag} ${targetMeta.country}. Click "Apply Language & Reload" to commit changes.`);
  };

  const handleLanguageChange = (lCode) => {
    setSelectedLanguageCode(lCode);
    soundFX?.playClickPop?.();
  };

  const handleSaveAndApply = () => {
    soundFX?.playSuccessChime?.();

    // Commit to LanguageContext and LocalStorage
    setCountry(selectedCountryCode);
    setLanguage(selectedLanguageCode);

    showToast(`✓ ${t('settings.selectedInfo', {
      lang: SUPPORTED_LANGUAGES[selectedLanguageCode]?.nativeName || selectedLanguageCode,
      currency: selectedCountryMeta.currency,
      dir: selectedIsRTL ? 'RTL' : 'LTR'
    })}`);

    // Optional quick reload for full DOM synchronization
    setTimeout(() => {
      window.location.reload();
    }, 500);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200 pb-10 text-slate-200 relative z-10">
      {internalToast && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs px-4 py-2.5 rounded-xl flex items-center gap-2 backdrop-blur-md shadow-2xl animate-in fade-in">
          <CheckCircle2 size={16} />
          <span className="font-semibold">{internalToast}</span>
        </div>
      )}

      <div className="win11-card rounded-3xl p-6 sm:p-8 space-y-6 border border-white/10">
        
        {/* Header Strip */}
        <div className="border-b border-white/10 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Globe className="text-cyan-400" size={20} />
              {t('settings.languageLocale')}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {t('settings.subtitle')}
            </p>
          </div>

          <button
            type="button"
            onClick={handleSaveAndApply}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-cyan-500/25 cursor-pointer transition shrink-0 active:scale-95"
          >
            <RefreshCw size={15} />
            <span>{t('settings.applyAndReload')}</span>
          </button>
        </div>

        {/* Configuration Selectors */}
        <div className="space-y-4">
          <h4 className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-2">
            <Languages size={15} />
            <span>Regional Hierarchy &amp; Auto-Cascading Settings</span>
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Country Selector */}
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1">
                {t('settings.targetCountry')} *
              </label>
              <select
                value={selectedCountryCode}
                onChange={(e) => handleCountrySelect(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 cursor-pointer font-bold"
              >
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.flag} {c.country} ({c.currency})
                  </option>
                ))}
              </select>
            </div>

            {/* Language Selector */}
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1">
                {t('settings.targetLanguage')} *
              </label>
              <select
                value={selectedLanguageCode}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="w-full bg-slate-900 border border-cyan-500/50 rounded-2xl px-4 py-2.5 text-xs text-amber-300 font-bold focus:outline-none focus:border-cyan-400 cursor-pointer"
              >
                {availableLanguages.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.nativeName} ({lang.name}) {lang.dir === 'rtl' ? '• RTL' : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Timezone */}
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1">
                {t('settings.timezone')}
              </label>
              <input
                type="text"
                readOnly
                value={selectedCountryMeta.timeZone}
                className="w-full bg-slate-950/80 border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-cyan-300 font-mono focus:outline-none cursor-default"
              />
            </div>

            {/* Currency Standard */}
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1">
                {t('settings.currencyStandard')}
              </label>
              <input
                type="text"
                readOnly
                value={`${selectedCountryMeta.currencyDisplay} [${selectedCountryMeta.currencySymbol}]`}
                className="w-full bg-slate-950/80 border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-emerald-300 font-mono font-bold focus:outline-none cursor-default"
              />
            </div>

          </div>
        </div>

        {/* Live Preview Card */}
        <div className="bg-slate-900/60 border border-white/10 rounded-2xl p-4.5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Compass size={14} className="text-cyan-400" />
              Live Regional Locale Preview
            </span>
            <div className="flex items-center gap-2">
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase border ${
                selectedIsRTL
                  ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                  : 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
              }`}>
                {selectedIsRTL ? 'RTL Layout' : 'LTR Layout'}
              </span>
              <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                {selectedCountryMeta.currency}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div className="bg-slate-950/70 border border-white/5 rounded-xl p-3">
              <div className="text-[11px] text-slate-400 mb-1 flex items-center gap-1">
                <DollarSign size={12} className="text-emerald-400" />
                <span>Currency Formatting</span>
              </div>
              <div className="text-sm font-bold font-mono text-emerald-300">
                {formatCurrency(125000, selectedCountryMeta.currency)}
              </div>
            </div>

            <div className="bg-slate-950/70 border border-white/5 rounded-xl p-3">
              <div className="text-[11px] text-slate-400 mb-1 flex items-center gap-1">
                <Calendar size={12} className="text-cyan-400" />
                <span>{t('settings.dateFormat')}</span>
              </div>
              <div className="text-sm font-bold font-mono text-cyan-300">
                {formatDate(new Date(), selectedCountryMeta.dateFormat)}
              </div>
            </div>

            <div className="bg-slate-950/70 border border-white/5 rounded-xl p-3">
              <div className="text-[11px] text-slate-400 mb-1 flex items-center gap-1">
                <ArrowRightLeft size={12} className="text-amber-400" />
                <span>{t('settings.textDirection')}</span>
              </div>
              <div className="text-sm font-bold text-amber-300">
                {selectedIsRTL ? 'Right-to-Left (RTL)' : 'Left-to-Right (LTR)'}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-white/10">
          <span className="text-[11px] text-slate-400">
            Selected Language: <strong className="text-amber-300 uppercase">{selectedLanguageCode}</strong> • Currency: <strong className="text-emerald-300 font-mono">{selectedCountryMeta.currencySymbol}</strong> • Direction: <strong className="text-cyan-300 uppercase">{selectedIsRTL ? 'RTL' : 'LTR'}</strong>
          </span>

          <button
            type="button"
            onClick={handleSaveAndApply}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white text-xs font-bold rounded-2xl shadow-lg shadow-cyan-500/25 cursor-pointer transition active:scale-95"
          >
            <RefreshCw size={15} />
            <span>{t('settings.applyAndReload')}</span>
          </button>
        </div>

      </div>
    </div>
  );
}
