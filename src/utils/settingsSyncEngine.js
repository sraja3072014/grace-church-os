// src/utils/settingsSyncEngine.js
import { getSupabase } from './supabaseClient';

export const DEFAULT_CHURCH_SETTINGS = {
  id: 'default_church_config',
  church_name: 'Grace Church',
  upi_vpa: 'gracechurch@okaxis',
  bank_details: {
    accountName: 'Grace Church Charitable Trust',
    accountNumber: '987654321012',
    ifsc: 'HDFC0001234',
    bankName: 'HDFC Bank',
    branch: 'Main Branch'
  },
  giving_categories: [
    { id: 'tithe', label: 'Tithe', active: true },
    { id: 'offering', label: 'Sunday Offering', active: true },
    { id: 'building', label: 'Building Fund', active: true },
    { id: 'missions', label: 'Missions', active: true }
  ],
  geofence_config: {
    enabled: true,
    radiusMeters: 100,
    campuses: [
      { id: 'HQ', name: 'Headquarters', lat: 11.0168, lng: 76.9558 }
    ]
  },
  locale_settings: {
    countryCode: 'IN',
    languageCode: 'en',
    currency: 'INR'
  },
  updated_at: new Date().toISOString(),
  updated_by: 'SUPER_ADMIN'
};

const LOCAL_STORAGE_KEY = 'graceos_church_settings';

export function getCachedChurchSettings() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return DEFAULT_CHURCH_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_CHURCH_SETTINGS,
      ...parsed,
      bank_details: { ...DEFAULT_CHURCH_SETTINGS.bank_details, ...(parsed.bank_details || {}) },
      geofence_config: { ...DEFAULT_CHURCH_SETTINGS.geofence_config, ...(parsed.geofence_config || {}) },
      locale_settings: { ...DEFAULT_CHURCH_SETTINGS.locale_settings, ...(parsed.locale_settings || {}) }
    };
  } catch {
    return DEFAULT_CHURCH_SETTINGS;
  }
}

export async function fetchAndCacheChurchSettings() {
  let settings = getCachedChurchSettings();
  try {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from('church_settings')
        .select('*')
        .eq('id', 'default_church_config')
        .single();

      if (data && !error) {
        settings = {
          ...DEFAULT_CHURCH_SETTINGS,
          ...data,
          bank_details: { ...DEFAULT_CHURCH_SETTINGS.bank_details, ...(data.bank_details || {}) },
          geofence_config: { ...DEFAULT_CHURCH_SETTINGS.geofence_config, ...(data.geofence_config || {}) },
          locale_settings: { ...DEFAULT_CHURCH_SETTINGS.locale_settings, ...(data.locale_settings || {}) }
        };
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(settings));
        window.dispatchEvent(new CustomEvent('graceos:church_settings_updated', { detail: settings }));
      }
    }
  } catch (err) {
    console.warn('[SettingsSyncEngine] Fetch error:', err);
  }
  return settings;
}

export async function saveChurchSettings(settingsPatch, updatedBy = 'ADMIN') {
  const current = getCachedChurchSettings();
  const merged = {
    ...current,
    ...settingsPatch,
    updated_at: new Date().toISOString(),
    updated_by: updatedBy
  };

  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(merged));
  window.dispatchEvent(new CustomEvent('graceos:church_settings_updated', { detail: merged }));

  try {
    const supabase = getSupabase();
    if (supabase) {
      const { error } = await supabase
        .from('church_settings')
        .upsert(merged, { onConflict: 'id' });

      if (error) console.warn('[SettingsSyncEngine] Upsert warning:', error.message);
    }
  } catch (err) {
    console.warn('[SettingsSyncEngine] Save error:', err);
  }

  return merged;
}

export function subscribeToChurchSettings(onUpdateCallback) {
  const supabase = getSupabase();
  if (!supabase) return () => {};

  const existingChannel = supabase.getChannels().find(
    (channel) => channel.topic === 'realtime:realtime_church_config_channel'
  );
  if (existingChannel) {
    void supabase.removeChannel(existingChannel);
  }

  const channel = supabase
    .channel('realtime_church_config_channel')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'church_settings',
        filter: 'id=eq.default_church_config'
      },
      (payload) => {
        if (payload.new) {
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(payload.new));
          if (typeof onUpdateCallback === 'function') onUpdateCallback(payload.new);
        }
      }
    )
    .subscribe();

  return () => {
    void supabase.removeChannel(channel);
  };
}
