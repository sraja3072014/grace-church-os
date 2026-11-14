// src/context/LanguageContext.jsx
// ============================================================
// GraceOS Zero-Dependency Offline-First i18n & Regional Locale Context
// ============================================================

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  COUNTRIES,
  SUPPORTED_LANGUAGES,
  DEFAULT_COUNTRY,
  DEFAULT_LANGUAGE,
  getCountryConfig,
  getLanguageConfig,
  isRTL,
  formatCurrencyAmount,
  formatDateByPattern
} from '../i18n/localeConfig';

// Import Translation Dictionaries statically for instantaneous zero-latency offline loading
import en from '../i18n/translations/en.json';
import ta from '../i18n/translations/ta.json';
import hi from '../i18n/translations/hi.json';
import si from '../i18n/translations/si.json';
import ar from '../i18n/translations/ar.json';
import te from '../i18n/translations/te.json';
import ml from '../i18n/translations/ml.json';
import kn from '../i18n/translations/kn.json';
import ms from '../i18n/translations/ms.json';
import de from '../i18n/translations/de.json';
import fr from '../i18n/translations/fr.json';

const TRANSLATIONS = {
  en,
  ta,
  hi,
  si,
  ar,
  te,
  ml,
  kn,
  ms,
  de,
  fr
};

const LanguageContext = createContext(null);

const STORAGE_KEY_SETTINGS = 'graceos_locale_settings';
const STORAGE_KEY_CONFIG = 'graceos_locale_config';

function getInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SETTINGS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.country && parsed.language) {
        return {
          country: parsed.country,
          language: parsed.language
        };
      }
    }
    // Fallback to legacy key
    const legacy = localStorage.getItem(STORAGE_KEY_CONFIG);
    if (legacy) {
      const parsed = JSON.parse(legacy);
      if (parsed) {
        return {
          country: parsed.code || parsed.country || DEFAULT_COUNTRY,
          language: parsed.language || parsed.activeLanguage || DEFAULT_LANGUAGE
        };
      }
    }
  } catch (e) {
    console.warn('[LanguageContext] Failed to read initial locale from localStorage:', e);
  }

  return {
    country: DEFAULT_COUNTRY,
    language: DEFAULT_LANGUAGE
  };
}

export function LanguageProvider({ children }) {
  const [localeState, setLocaleState] = useState(getInitialState);

  const countryConfig = useMemo(() => {
    return getCountryConfig(localeState.country);
  }, [localeState.country]);

  const langConfig = useMemo(() => {
    return getLanguageConfig(localeState.language);
  }, [localeState.language]);

  const dir = useMemo(() => {
    return isRTL(localeState.language) ? 'rtl' : 'ltr';
  }, [localeState.language]);

  // Sync document root attributes and local storage
  useEffect(() => {
    try {
      document.documentElement.lang = localeState.language;
      document.documentElement.dir = dir;

      // Persist to modern storage key
      const payload = {
        country: localeState.country,
        language: localeState.language,
        currency: countryConfig.currency,
        currencySymbol: countryConfig.currencySymbol,
        dateFormat: countryConfig.dateFormat,
        timeZone: countryConfig.timeZone,
        dir,
        updatedAt: new Date().toISOString()
      };
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(payload));

      // Backward compatibility sync for legacy consumers
      localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify({
        ...countryConfig,
        language: localeState.language,
        activeLanguage: localeState.language,
        dir
      }));

      // Dispatch event for components listening to window
      window.dispatchEvent(new CustomEvent('graceos_locale_changed', { detail: payload }));
    } catch (e) {
      console.warn('[LanguageContext] Storage sync error:', e);
    }
  }, [localeState, countryConfig, dir]);

  // Set country and cascade default language if current language is not supported
  const setCountry = useCallback((newCountryCode) => {
    const target = getCountryConfig(newCountryCode);
    setLocaleState((prev) => {
      let targetLang = prev.language;
      if (!target.languages.includes(targetLang)) {
        targetLang = target.defaultLanguage || target.languages[0] || 'en';
      }
      return {
        country: target.code,
        language: targetLang
      };
    });
  }, []);

  // Set active language
  const setLanguage = useCallback((newLangCode) => {
    if (!SUPPORTED_LANGUAGES[newLangCode]) {
      console.warn(`[LanguageContext] Unsupported language code: ${newLangCode}`);
      return;
    }
    setLocaleState((prev) => ({
      ...prev,
      language: newLangCode
    }));
  }, []);

  // Set both country and language in one call
  const changeLocale = useCallback(({ country, language }) => {
    setLocaleState((prev) => {
      const nextCountry = country || prev.country;
      const targetCountryConfig = getCountryConfig(nextCountry);
      let nextLang = language || prev.language;
      if (!targetCountryConfig.languages.includes(nextLang)) {
        nextLang = targetCountryConfig.defaultLanguage || 'en';
      }
      return {
        country: nextCountry,
        language: nextLang
      };
    });
  }, []);

  // Lookup key in nested object with fallback
  const resolveKey = useCallback((obj, path) => {
    if (!obj || typeof obj !== 'object') return null;
    const parts = path.split('.');
    let current = obj;
    for (const part of parts) {
      if (current && typeof current === 'object' && part in current) {
        current = current[part];
      } else {
        return null;
      }
    }
    return typeof current === 'string' ? current : null;
  }, []);

  // Translation function t(key, params)
  const t = useCallback((key, params = {}) => {
    if (!key) return '';

    const activeDict = TRANSLATIONS[localeState.language] || TRANSLATIONS.en;
    const fallbackDict = TRANSLATIONS.en;

    let text = resolveKey(activeDict, key);

    // Fallback to English if missing in active dictionary
    if (text === null && activeDict !== fallbackDict) {
      text = resolveKey(fallbackDict, key);
    }

    // If still missing, return key or last chunk of key
    if (text === null) {
      return key.split('.').pop() || key;
    }

    // Interpolate params: handles both {{param}} and {param}
    if (params && typeof params === 'object') {
      for (const [pKey, pVal] of Object.entries(params)) {
        const doubleRegex = new RegExp(`\\{\\{\\s*${pKey}\\s*\\}\\}`, 'g');
        const singleRegex = new RegExp(`\\{\\s*${pKey}\\s*\\}`, 'g');
        text = text.replace(doubleRegex, String(pVal)).replace(singleRegex, String(pVal));
      }
    }

    return text;
  }, [localeState.language, resolveKey]);

  // Format currency wrapper
  const formatCurrency = useCallback((amount, customCurrency) => {
    const curr = customCurrency || countryConfig.currency;
    return formatCurrencyAmount(amount, curr, countryConfig.locale || `en-${countryConfig.code}`);
  }, [countryConfig]);

  // Format date wrapper
  const formatDate = useCallback((dateInput, customFormat) => {
    const fmt = customFormat || countryConfig.dateFormat;
    return formatDateByPattern(dateInput, fmt);
  }, [countryConfig]);

  const value = useMemo(() => ({
    t,
    language: localeState.language,
    country: localeState.country,
    countryConfig,
    langConfig,
    dir,
    isRTL: dir === 'rtl',
    currency: countryConfig.currency,
    currencySymbol: countryConfig.currencySymbol,
    dateFormat: countryConfig.dateFormat,
    timeZone: countryConfig.timeZone,
    setCountry,
    setLanguage,
    changeLocale,
    formatCurrency,
    formatDate,
    countries: COUNTRIES,
    supportedLanguages: SUPPORTED_LANGUAGES,
    translations: TRANSLATIONS
  }), [
    t,
    localeState,
    countryConfig,
    langConfig,
    dir,
    setCountry,
    setLanguage,
    changeLocale,
    formatCurrency,
    formatDate
  ]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(LanguageContext);
  if (!context) {
    // Graceful fallback if invoked outside provider
    return {
      t: (key) => key.split('.').pop() || key,
      language: 'en',
      country: 'IN',
      countryConfig: getCountryConfig('IN'),
      langConfig: getLanguageConfig('en'),
      dir: 'ltr',
      isRTL: false,
      currency: 'INR',
      currencySymbol: '₹',
      dateFormat: 'DD/MM/YYYY',
      timeZone: 'Asia/Kolkata',
      setCountry: () => {},
      setLanguage: () => {},
      changeLocale: () => {},
      formatCurrency: (amount) => `₹${amount}`,
      formatDate: (d) => String(d),
      countries: COUNTRIES,
      supportedLanguages: SUPPORTED_LANGUAGES
    };
  }
  return context;
}

export default LanguageContext;
