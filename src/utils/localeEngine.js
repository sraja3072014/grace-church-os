// src/utils/localeEngine.js
// Backward-compatible locale engine forwarding to centralized i18n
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

const MODERN_TRANSLATIONS = { en, ta, hi, si, ar, te, ml, kn, ms, de, fr };

export const TRANSLATIONS = {
  en: {
    dashboard: 'Main Dashboard',
    attendance: 'Attendance',
    members: 'Members Desk',
    visitors: 'Visitors Hub',
    ministries: 'Ministries & Kids',
    prayer: 'Prayer Wall',
    events: 'Events Hub',
    livestream: 'Live Desk',
    finance: 'Finance & 80G',
    broadcast: 'Broadcast Hub',
    reports: 'Reports',
    settings: 'Settings',
    totalCongregation: 'Total Congregation',
    registeredHouseholds: 'Registered Households',
    monthGiving: 'Month Giving Inflow',
    todayCheckins: 'Today\'s Check-ins',
    quickAttendance: 'Quick Attendance Marker'
  },
  ta: {
    dashboard: 'பிரதான முகப்பு பலகை',
    attendance: 'வருகைப் பதிவு',
    members: 'விசுவாசிகள் பதிவேடு',
    visitors: 'வருகையாளர்கள் மையம்',
    ministries: 'பணித்தளங்கள் & சிறுவர் சபை',
    prayer: 'ஜெபச் சுவர்',
    events: 'நிகழ்வுகள் & நாட்காட்டி',
    livestream: 'நேரலை மேடைத் திரை',
    finance: 'நிதி & 80G வரி விலக்கு',
    broadcast: 'அறிவிப்பு தளம்',
    reports: 'தணிக்கை அறிக்கைகள்',
    settings: 'அமைப்புகள்',
    totalCongregation: 'மொத்த விசுவாசிகள்',
    registeredHouseholds: 'பதிவுசெய்த குடும்பங்கள்',
    monthGiving: 'மாதக் காணிக்கை வரவு',
    todayCheckins: 'இன்றைய வருகைகள்',
    quickAttendance: 'விரைவு வருகைப் பதிவு'
  },
  ml: {
    dashboard: 'പ്രധാന ഡാഷ്‌ബോർഡ്',
    attendance: 'ഹാജർ നില',
    members: 'വിശ്വാസികളുടെ രജിസ്റ്റർ',
    visitors: 'സന്ദർശക കേന്ദ്രം',
    ministries: 'ശുശ്രൂഷകളും കുട്ടികളും',
    prayer: 'പ്രാർത്ഥനാ മതിൽ',
    events: 'പരിപാടികളും കലണ്ടറും',
    livestream: 'തത്സമയ വേദി',
    finance: 'സാമ്പത്തികം & 80G',
    broadcast: 'ബ്രോഡ്കാസ്റ്റ് ഹബ്',
    reports: 'ഓഡിറ്റ് റിപ്പോർട്ടുകൾ',
    settings: 'ക്രമീകരണങ്ങൾ',
    totalCongregation: 'ആകെ സഭാംഗങ്ങൾ',
    registeredHouseholds: 'രജിസ്റ്റർ ചെയ്ത കുടുംബങ്ങൾ',
    monthGiving: 'പ്രതിമാസ വരവ്',
    todayCheckins: 'ഇന്നത്തെ ഹാജർ',
    quickAttendance: 'ദ്രുത ഹാജർ അടയാളപ്പെടുത്തൽ'
  },
  te: {
    dashboard: 'ప్రధాన డాష్‌బోర్డ్',
    attendance: 'హాజరు',
    members: 'విశ్వాసుల రిజిస్టర్',
    visitors: 'సందర్శకుల కేంద్రం',
    ministries: 'పరిచర్యలు & పిల్లలు',
    prayer: 'ప్రార్థన గోడ',
    events: 'కార్యక్రమాలు & క్యాలెండర్',
    livestream: 'లైవ్ డెస్క్',
    finance: 'ఆర్థికం & 80G',
    broadcast: 'ప్రసార కేంద్రం',
    reports: 'ఆడిట్ నివేదికలు',
    settings: 'సెట్టింగ్‌లు',
    totalCongregation: 'మొత్తం విశ్వాసులు',
    registeredHouseholds: 'నమోదిత కుటుంబాలు',
    monthGiving: 'నెలవారీ ఆదాయం',
    todayCheckins: 'నేటి హాజరు',
    quickAttendance: 'శీఘ్ర హాజరు నమోదు'
  },
  kn: {
    dashboard: 'ಮುಖ್ಯ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    attendance: 'ಹಾಜರಾತಿ',
    members: 'ವಿಶ್ವಾಸಿಗಳ ನೋಂದಣಿ',
    visitors: 'ಸಂದರ್ಶಕರ ಕೇಂದ್ರ',
    ministries: 'ಸೇವೆಗಳು ಮತ್ತು ಮಕ್ಕಳು',
    prayer: 'ಪ್ರಾರ್ಥನಾ ಗೋಡೆ',
    events: 'ಕಾರ್ಯಕ್ರಮಗಳು',
    livestream: 'ಲೈವ್ ಡೆಸ್ಕ್',
    finance: 'ಹಣಕಾಸು & 80G',
    broadcast: 'ಪ್ರಸಾರ ಕೇಂದ್ರ',
    reports: 'ವರದಿಗಳು',
    settings: 'ಸಂಯೋಜನೆಗಳು',
    totalCongregation: 'ಒಟ್ಟು ಸಭಿಕರು',
    registeredHouseholds: 'ನೋಂದಾಯಿತ ಕುಟುಂಬಗಳು',
    monthGiving: 'ಮಾಸಿಕ ಕಾಣಿಕೆ',
    todayCheckins: 'ಇಂದಿನ ಹಾಜರಾತಿ',
    quickAttendance: 'ತ್ವರಿತ ಹಾಜರಾತಿ'
  },
  hi: {
    dashboard: 'मुख्य डैशबोर्ड',
    attendance: 'उपस्थिति',
    members: 'सदस्य निर्देशिका',
    visitors: 'आगंतुक केंद्र',
    ministries: 'मंत्रालय और बच्चे',
    prayer: 'प्रार्थना दीवार',
    events: 'कार्यक्रम और कैलेंडर',
    livestream: 'लाइव डेस्क',
    finance: 'वित्त और 80G',
    broadcast: 'प्रसारण केंद्र',
    reports: 'ऑडिट रिपोर्ट',
    settings: 'सेटिंग्स',
    totalCongregation: 'कुल विश्वासी',
    registeredHouseholds: 'पंजीकृत परिवार',
    monthGiving: 'मासिक दान और भेंट',
    todayCheckins: 'आज की उपस्थिति',
    quickAttendance: 'त्वरित उपस्थिति'
  },
  si: {
    dashboard: 'ප්‍රධාන පාලක පුවරුව',
    attendance: 'පැමිණීම',
    members: 'සාමාජික කවුළුව',
    visitors: 'අමුත්තන්ගේ මධ්‍යස්ථානය',
    ministries: 'සේවාවන් සහ ළමුන්',
    prayer: 'යාච්ඤා පවුර',
    events: 'සිදුවීම් මධ්‍යස්ථානය',
    livestream: 'සජීවී විකාශය',
    finance: 'මූල්‍ය සහ බදු',
    broadcast: 'විකාශන කේන්ද්‍රය',
    reports: 'වාර්තා',
    settings: 'සැකසුම්',
    totalCongregation: 'මුළු සභාව',
    registeredHouseholds: 'ලියාපදිංචි පවුල්',
    monthGiving: 'මාසික පරිත්‍යාග',
    todayCheckins: 'අද පැමිණීම්',
    quickAttendance: 'ඉක්මන් පැමිණීම සලකුණු කිරීම'
  },
  es: {
    dashboard: 'Panel Principal',
    attendance: 'Asistencia',
    members: 'Registro de Miembros',
    visitors: 'Centro de Visitantes',
    ministries: 'Ministerios y Niños',
    prayer: 'Muro de Oración',
    events: 'Eventos y Calendario',
    livestream: 'Escenario en Vivo',
    finance: 'Finanzas y Donaciones',
    broadcast: 'Centro de Difusión',
    reports: 'Informes de Auditoría',
    settings: 'Ajustes',
    totalCongregation: 'Congregación Total',
    registeredHouseholds: 'Familias Registradas',
    monthGiving: 'Ingresos del Mes',
    todayCheckins: 'Registros de Hoy',
    quickAttendance: 'Marcador Rápido'
  },
  fr: {
    dashboard: 'Tableau de Bord',
    attendance: 'Présence',
    members: 'Registre des Membres',
    visitors: 'Centre des Visiteurs',
    ministries: 'Ministères et Enfants',
    prayer: 'Mur de Prière',
    events: 'Événements et Calendrier',
    livestream: 'Scène en Direct',
    finance: 'Finances & Dons',
    broadcast: 'Centre de Diffusion',
    reports: 'Rapports d\'Audit',
    settings: 'Paramètres',
    totalCongregation: 'Congrégation Totale',
    registeredHouseholds: 'Familles Enregistrées',
    monthGiving: 'Dons du Mois',
    todayCheckins: 'Présences du Jour',
    quickAttendance: 'Pointage Rapide'
  },
  de: {
    dashboard: 'Haupt-Dashboard',
    attendance: 'Anwesenheit',
    members: 'Mitgliederkartei',
    visitors: 'Besucherzentrum',
    ministries: 'Dienste & Kinder',
    prayer: 'Gebetswand',
    events: 'Veranstaltungen & Kalender',
    livestream: 'Live-Bühne',
    finance: 'Finanzen & 80G',
    broadcast: 'Sendezentrum',
    reports: 'Prüfberichte',
    settings: 'Einstellungen',
    totalCongregation: 'Gemeinde Gesamt',
    registeredHouseholds: 'Registrierte Familien',
    monthGiving: 'Monatseinnahmen',
    todayCheckins: 'Heutige Check-ins',
    quickAttendance: 'Schnellanwesenheit'
  },
  ar: {
    dashboard: 'لوحة التحكم الرئيسية',
    attendance: 'الحضور',
    members: 'سجل الأعضاء',
    visitors: 'مركز الزوار',
    ministries: 'الخدمات والأطفال',
    prayer: 'جدار الصلاة',
    events: 'الأحداث والتقويم',
    livestream: 'البث المباشر',
    finance: 'المالية والتبرعات',
    broadcast: 'مركز البث',
    reports: 'تقارير التدقيق',
    settings: 'الإعدادات',
    totalCongregation: 'إجمالي المصلين',
    registeredHouseholds: 'العائلات المسجلة',
    monthGiving: 'عطاء الشهر',
    todayCheckins: 'تسجيلات اليوم',
    quickAttendance: 'تسجيل حضور سريع'
  }
};

export function getActiveLanguage() {
  try {
    const modern = JSON.parse(localStorage.getItem('graceos_locale_settings') || '{}');
    if (modern.language) return modern.language.split('-')[0].toLowerCase();

    const localeCfg = JSON.parse(localStorage.getItem('graceos_locale_config') || '{}');
    if (localeCfg.language) return localeCfg.language.split('-')[0].toLowerCase();
    
    const advCfg = JSON.parse(localStorage.getItem('app_advanced_config') || '{}');
    const resolvedLang = advCfg.language || advCfg.defaultLanguage || 'en';
    return resolvedLang.split('-')[0].toLowerCase();
  } catch {
    return 'en';
  }
}

export function t(key, params = {}) {
  const lang = getActiveLanguage();
  
  // Try flat legacy dictionary first
  if (TRANSLATIONS[lang]?.[key]) {
    return TRANSLATIONS[lang][key];
  }

  // Try nested path in modern dictionaries
  const dict = MODERN_TRANSLATIONS[lang] || MODERN_TRANSLATIONS.en;
  const parts = key.split('.');
  let current = dict;
  for (const part of parts) {
    if (current && typeof current === 'object' && part in current) {
      current = current[part];
    } else {
      current = null;
      break;
    }
  }

  if (typeof current === 'string') {
    let result = current;
    if (params && typeof params === 'object') {
      for (const [k, v] of Object.entries(params)) {
        result = result.replace(new RegExp(`\\{\\{?\\s*${k}\\s*\\}\\}?`, 'g'), String(v));
      }
    }
    return result;
  }

  return TRANSLATIONS['en']?.[key] || key;
}
