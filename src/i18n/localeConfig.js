// src/i18n/localeConfig.js
// ============================================================
// GraceOS Global Regional Locale & Language Configuration
// ============================================================

export const SUPPORTED_LANGUAGES = {
  en: { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr' },
  ta: { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', dir: 'ltr' },
  hi: { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', dir: 'ltr' },
  te: { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', dir: 'ltr' },
  ml: { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', dir: 'ltr' },
  kn: { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', dir: 'ltr' },
  si: { code: 'si', name: 'Sinhala', nativeName: 'සිංහල', dir: 'ltr' },
  ms: { code: 'ms', name: 'Malay', nativeName: 'Bahasa Melayu', dir: 'ltr' },
  zh: { code: 'zh', name: 'Chinese', nativeName: '中文', dir: 'ltr' },
  ar: { code: 'ar', name: 'Arabic', nativeName: 'العربية', dir: 'rtl' },
  de: { code: 'de', name: 'German', nativeName: 'Deutsch', dir: 'ltr' },
  fr: { code: 'fr', name: 'French', nativeName: 'Français', dir: 'ltr' },
  es: { code: 'es', name: 'Spanish', nativeName: 'Español', dir: 'ltr' }
};

export const COUNTRIES = [
  {
    code: 'IN',
    country: 'India',
    flag: '🇮🇳',
    currency: 'INR',
    currencySymbol: '₹',
    currencyDisplay: 'INR (₹)',
    dateFormat: 'DD/MM/YYYY',
    timeZone: 'Asia/Kolkata (IST +5:30)',
    timeZoneId: 'Asia/Kolkata',
    dir: 'ltr',
    defaultLanguage: 'en',
    languages: ['en', 'ta', 'hi', 'te', 'ml', 'kn']
  },
  {
    code: 'LK',
    country: 'Sri Lanka',
    flag: '🇱🇰',
    currency: 'LKR',
    currencySymbol: 'Rs.',
    currencyDisplay: 'LKR (Rs.)',
    dateFormat: 'DD/MM/YYYY',
    timeZone: 'Asia/Colombo (SLST +5:30)',
    timeZoneId: 'Asia/Colombo',
    dir: 'ltr',
    defaultLanguage: 'en',
    languages: ['en', 'ta', 'si']
  },
  {
    code: 'SG',
    country: 'Singapore',
    flag: '🇸🇬',
    currency: 'SGD',
    currencySymbol: 'S$',
    currencyDisplay: 'SGD (S$)',
    dateFormat: 'DD/MM/YYYY',
    timeZone: 'Asia/Singapore (SGT +8:00)',
    timeZoneId: 'Asia/Singapore',
    dir: 'ltr',
    defaultLanguage: 'en',
    languages: ['en', 'ta', 'ms', 'zh']
  },
  {
    code: 'MY',
    country: 'Malaysia',
    flag: '🇲🇾',
    currency: 'MYR',
    currencySymbol: 'RM',
    currencyDisplay: 'MYR (RM)',
    dateFormat: 'DD/MM/YYYY',
    timeZone: 'Asia/Kuala_Lumpur (MYT +8:00)',
    timeZoneId: 'Asia/Kuala_Lumpur',
    dir: 'ltr',
    defaultLanguage: 'ms',
    languages: ['ms', 'en', 'ta', 'zh']
  },
  {
    code: 'AE',
    country: 'United Arab Emirates / Arabia',
    flag: '🇦🇪',
    currency: 'AED',
    currencySymbol: 'د.إ',
    currencyDisplay: 'AED (د.إ)',
    dateFormat: 'DD/MM/YYYY',
    timeZone: 'Asia/Dubai (GST +4:00)',
    timeZoneId: 'Asia/Dubai',
    dir: 'rtl',
    defaultLanguage: 'ar',
    languages: ['ar', 'en']
  },
  {
    code: 'DE',
    country: 'Germany',
    flag: '🇩🇪',
    currency: 'EUR',
    currencySymbol: '€',
    currencyDisplay: 'EUR (€)',
    dateFormat: 'DD.MM.YYYY',
    timeZone: 'Europe/Berlin (CET +1:00)',
    timeZoneId: 'Europe/Berlin',
    dir: 'ltr',
    defaultLanguage: 'de',
    languages: ['de', 'en']
  },
  {
    code: 'FR',
    country: 'France',
    flag: '🇫🇷',
    currency: 'EUR',
    currencySymbol: '€',
    currencyDisplay: 'EUR (€)',
    dateFormat: 'DD/MM/YYYY',
    timeZone: 'Europe/Paris (CET +1:00)',
    timeZoneId: 'Europe/Paris',
    dir: 'ltr',
    defaultLanguage: 'fr',
    languages: ['fr', 'en']
  },
  {
    code: 'US',
    country: 'United States',
    flag: '🇺🇸',
    currency: 'USD',
    currencySymbol: '$',
    currencyDisplay: 'USD ($)',
    dateFormat: 'MM/DD/YYYY',
    timeZone: 'America/New_York (EST -5:00)',
    timeZoneId: 'America/New_York',
    dir: 'ltr',
    defaultLanguage: 'en',
    languages: ['en', 'es']
  },
  {
    code: 'GB',
    country: 'United Kingdom',
    flag: '🇬🇧',
    currency: 'GBP',
    currencySymbol: '£',
    currencyDisplay: 'GBP (£)',
    dateFormat: 'DD/MM/YYYY',
    timeZone: 'Europe/London (GMT/BST)',
    timeZoneId: 'Europe/London',
    dir: 'ltr',
    defaultLanguage: 'en',
    languages: ['en']
  }
];

export const DEFAULT_COUNTRY_CODE = 'IN';
export const DEFAULT_LANGUAGE_CODE = 'en';
export const DEFAULT_COUNTRY = DEFAULT_COUNTRY_CODE;
export const DEFAULT_LANGUAGE = DEFAULT_LANGUAGE_CODE;

export function getCountryConfig(codeOrName) {
  if (!codeOrName) return COUNTRIES[0];
  const query = String(codeOrName).trim().toLowerCase();
  return (
    COUNTRIES.find(
      (c) => c.code.toLowerCase() === query || c.country.toLowerCase() === query
    ) || COUNTRIES[0]
  );
}

export function getLanguageConfig(code) {
  const c = String(code || '').trim().toLowerCase().split('-')[0];
  return SUPPORTED_LANGUAGES[c] || SUPPORTED_LANGUAGES[DEFAULT_LANGUAGE_CODE];
}

export function getLanguagesForCountry(countryCode) {
  const country = getCountryConfig(countryCode);
  return (country.languages || []).map((code) => getLanguageConfig(code));
}

export function isRTL(langCode) {
  return getLanguageConfig(langCode).dir === 'rtl';
}

/**
 * Format currency amount based on currency code and optional custom symbol
 */
export function formatCurrencyAmount(amount, currencyCode = 'INR', currencySymbol = '₹') {
  const num = Number(amount);
  if (!Number.isFinite(num)) return `${currencySymbol} 0`;

  try {
    const formatted = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currencyCode,
      currencyDisplay: 'narrowSymbol',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }).format(num);

    return formatted;
  } catch {
    return `${currencySymbol} ${num.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
  }
}

/**
 * Format date string or Date object based on region's dateFormat
 */
export function formatDateByPattern(dateInput, pattern = 'DD/MM/YYYY') {
  if (!dateInput) return '';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return String(dateInput);

  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = String(d.getFullYear());

  switch (pattern) {
    case 'MM/DD/YYYY':
      return `${month}/${day}/${year}`;
    case 'DD.MM.YYYY':
      return `${day}.${month}.${year}`;
    case 'YYYY-MM-DD':
      return `${year}-${month}-${day}`;
    case 'DD/MM/YYYY':
    default:
      return `${day}/${month}/${year}`;
  }
}
