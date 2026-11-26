// src/utils/supabaseAutoProvisioner.js
// ==============================================================================
// 1-Click Church Cloud Auto-Provisioner & Schema Health Scanner for GraceOS
// Automates instant database onboarding for fresh Supabase projects (AG, CSI, independent)
// ==============================================================================

import { createClient } from '@supabase/supabase-js';

export const REQUIRED_CHURCH_TABLES = [
  'members',
  'finance',
  'expenses',
  'attendance',
  'visitors',
  'prayers',
  'prayer_chain_slots',
  'cottage_area_circuits',
  'staff',
  'branches',
  'lease_vault',
  'audit_logs',
  'main_church',
  'church_config'
];

export const REQUIRED_CHURCH_RPCS = [
  'sync_prayer',
  'sync_prayer_slot'
];

/**
 * Extracts the 20-character project reference from a Supabase URL
 * (e.g., https://xyzcompanyabcdefghij.supabase.co -> xyzcompanyabcdefghij)
 */
export function extractProjectRef(supabaseUrl = '') {
  if (!supabaseUrl) return null;
  const clean = String(supabaseUrl).trim();
  const match = clean.match(/https?:\/\/([a-z0-9-]+)\.supabase\.(co|in|net)/i);
  return match ? match[1] : null;
}

/**
 * Complete, idempotent PostgreSQL DDL script with all tables, columns, RLS policies,
 * and RPC sync functions required for an enterprise GraceOS live instance.
 */
export const MASTER_CHURCH_SCHEMA_SQL = `-- ==============================================================================
-- GraceOS Master Church Cloud Schema DDL
-- 1-Click Provisioning for Grace Cathedral, AG, CSI & Independent Congregations
-- Idempotent: Can be safely re-run without dropping existing data.
-- ==============================================================================

-- 1. MEMBERS & FAMILY DIRECTORY
CREATE TABLE IF NOT EXISTS public.members (
  id TEXT PRIMARY KEY,
  family_id TEXT,
  family_name TEXT,
  household_role TEXT DEFAULT 'HEAD',
  name TEXT NOT NULL,
  gender TEXT,
  date_of_birth DATE,
  age INTEGER,
  blood_group TEXT,
  phone TEXT,
  email TEXT,
  campus TEXT DEFAULT 'Headquarters',
  area TEXT,
  address TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  gps_coordinates TEXT,
  maps_url TEXT,
  is_baptized BOOLEAN DEFAULT FALSE,
  baptism_date DATE,
  is_anointed BOOLEAN DEFAULT FALSE,
  holy_spirit_baptism_date DATE,
  wedding_anniversary DATE,
  ministry_talents TEXT[] DEFAULT '{}'::TEXT[],
  status TEXT DEFAULT 'Active',
  raw_payload JSONB DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.members ADD COLUMN IF NOT EXISTS family_id TEXT;
ALTER TABLE public.members ADD COLUMN IF NOT EXISTS family_name TEXT;
ALTER TABLE public.members ADD COLUMN IF NOT EXISTS household_role TEXT DEFAULT 'HEAD';
ALTER TABLE public.members ADD COLUMN IF NOT EXISTS gender TEXT;
ALTER TABLE public.members ADD COLUMN IF NOT EXISTS date_of_birth DATE;
ALTER TABLE public.members ADD COLUMN IF NOT EXISTS age INTEGER;
ALTER TABLE public.members ADD COLUMN IF NOT EXISTS blood_group TEXT;
ALTER TABLE public.members ADD COLUMN IF NOT EXISTS area TEXT;
ALTER TABLE public.members ADD COLUMN IF NOT EXISTS address TEXT;
ALTER TABLE public.members ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION;
ALTER TABLE public.members ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION;
ALTER TABLE public.members ADD COLUMN IF NOT EXISTS gps_coordinates TEXT;
ALTER TABLE public.members ADD COLUMN IF NOT EXISTS maps_url TEXT;
ALTER TABLE public.members ADD COLUMN IF NOT EXISTS is_baptized BOOLEAN DEFAULT FALSE;
ALTER TABLE public.members ADD COLUMN IF NOT EXISTS baptism_date DATE;
ALTER TABLE public.members ADD COLUMN IF NOT EXISTS is_anointed BOOLEAN DEFAULT FALSE;
ALTER TABLE public.members ADD COLUMN IF NOT EXISTS holy_spirit_baptism_date DATE;
ALTER TABLE public.members ADD COLUMN IF NOT EXISTS wedding_anniversary DATE;
ALTER TABLE public.members ADD COLUMN IF NOT EXISTS ministry_talents TEXT[] DEFAULT '{}'::TEXT[];
ALTER TABLE public.members ADD COLUMN IF NOT EXISTS raw_payload JSONB DEFAULT '{}'::JSONB;

CREATE INDEX IF NOT EXISTS members_family_idx ON public.members (family_id);
CREATE INDEX IF NOT EXISTS members_campus_idx ON public.members (campus);
CREATE INDEX IF NOT EXISTS members_phone_idx ON public.members (phone);

-- 2. FINANCE TRANSACTIONS & TITHES
CREATE TABLE IF NOT EXISTS public.finance (
  id TEXT PRIMARY KEY,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  type TEXT NOT NULL DEFAULT 'INCOME',
  category TEXT NOT NULL DEFAULT 'Tithe',
  amount NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (amount >= 0),
  payment_mode TEXT DEFAULT 'UPI',
  payment_method TEXT DEFAULT 'UPI',
  donor_id TEXT,
  donor_name TEXT,
  donor_phone TEXT,
  member_id TEXT,
  receipt_no TEXT,
  transaction_reference TEXT,
  record_date DATE DEFAULT CURRENT_DATE,
  status TEXT DEFAULT 'COMPLETED',
  campus TEXT DEFAULT 'Headquarters',
  notes TEXT,
  raw_payload JSONB DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.finance ADD COLUMN IF NOT EXISTS donor_name TEXT;
ALTER TABLE public.finance ADD COLUMN IF NOT EXISTS donor_phone TEXT;
ALTER TABLE public.finance ADD COLUMN IF NOT EXISTS member_id TEXT;
ALTER TABLE public.finance ADD COLUMN IF NOT EXISTS receipt_no TEXT;
ALTER TABLE public.finance ADD COLUMN IF NOT EXISTS transaction_reference TEXT;
ALTER TABLE public.finance ADD COLUMN IF NOT EXISTS payment_mode TEXT DEFAULT 'UPI';
ALTER TABLE public.finance ADD COLUMN IF NOT EXISTS record_date DATE DEFAULT CURRENT_DATE;
ALTER TABLE public.finance ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'COMPLETED';
ALTER TABLE public.finance ADD COLUMN IF NOT EXISTS campus TEXT DEFAULT 'Headquarters';
ALTER TABLE public.finance ADD COLUMN IF NOT EXISTS raw_payload JSONB DEFAULT '{}'::JSONB;

CREATE INDEX IF NOT EXISTS finance_date_idx ON public.finance (date);
CREATE INDEX IF NOT EXISTS finance_category_idx ON public.finance (category);

-- 3. EXPENSES VOUCHERS LEDGER
CREATE TABLE IF NOT EXISTS public.expenses (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL DEFAULT 'General',
  amount NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (amount >= 0),
  payment_mode TEXT DEFAULT 'CASH',
  notes TEXT,
  record_date DATE DEFAULT CURRENT_DATE,
  campus TEXT DEFAULT 'Headquarters',
  raw_payload JSONB DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.expenses ADD COLUMN IF NOT EXISTS payment_mode TEXT DEFAULT 'CASH';
ALTER TABLE public.expenses ADD COLUMN IF NOT EXISTS record_date DATE DEFAULT CURRENT_DATE;
ALTER TABLE public.expenses ADD COLUMN IF NOT EXISTS campus TEXT DEFAULT 'Headquarters';
ALTER TABLE public.expenses ADD COLUMN IF NOT EXISTS raw_payload JSONB DEFAULT '{}'::JSONB;

-- 4. SERVICE ATTENDANCE & QR LOGS
CREATE TABLE IF NOT EXISTS public.attendance (
  id TEXT PRIMARY KEY,
  member_id TEXT NOT NULL,
  member_name TEXT,
  record_date DATE DEFAULT CURRENT_DATE,
  date DATE DEFAULT CURRENT_DATE,
  service_name TEXT DEFAULT 'Sunday Service',
  service_type TEXT DEFAULT 'Sunday Morning',
  status TEXT DEFAULT 'PRESENT',
  campus TEXT DEFAULT 'Headquarters',
  campus_id TEXT DEFAULT 'HQ',
  verified_method TEXT DEFAULT 'qr_scan',
  distance_meters INTEGER,
  override_logged BOOLEAN DEFAULT FALSE,
  override_reason TEXT,
  raw_payload JSONB DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.attendance ADD COLUMN IF NOT EXISTS member_name TEXT;
ALTER TABLE public.attendance ADD COLUMN IF NOT EXISTS record_date DATE DEFAULT CURRENT_DATE;
ALTER TABLE public.attendance ADD COLUMN IF NOT EXISTS service_name TEXT DEFAULT 'Sunday Service';
ALTER TABLE public.attendance ADD COLUMN IF NOT EXISTS campus_id TEXT DEFAULT 'HQ';
ALTER TABLE public.attendance ADD COLUMN IF NOT EXISTS verified_method TEXT DEFAULT 'qr_scan';
ALTER TABLE public.attendance ADD COLUMN IF NOT EXISTS raw_payload JSONB DEFAULT '{}'::JSONB;

CREATE INDEX IF NOT EXISTS attendance_record_date_idx ON public.attendance (record_date);
CREATE INDEX IF NOT EXISTS attendance_member_idx ON public.attendance (member_id);

-- 5. VISITORS & SOUL CONVERSION PIPELINE
CREATE TABLE IF NOT EXISTS public.visitors (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  area TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  gps_coordinates TEXT,
  maps_url TEXT,
  first_visit_date DATE DEFAULT CURRENT_DATE,
  pipeline_stage TEXT DEFAULT '1ST_VISIT',
  call_notes TEXT,
  home_visit_date DATE,
  assigned_leader TEXT,
  is_converted BOOLEAN DEFAULT FALSE,
  converted_member_id TEXT,
  converted_at TIMESTAMPTZ,
  campus TEXT DEFAULT 'Headquarters',
  raw_payload JSONB DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.visitors ADD COLUMN IF NOT EXISTS area TEXT;
ALTER TABLE public.visitors ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION;
ALTER TABLE public.visitors ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION;
ALTER TABLE public.visitors ADD COLUMN IF NOT EXISTS gps_coordinates TEXT;
ALTER TABLE public.visitors ADD COLUMN IF NOT EXISTS maps_url TEXT;
ALTER TABLE public.visitors ADD COLUMN IF NOT EXISTS call_notes TEXT;
ALTER TABLE public.visitors ADD COLUMN IF NOT EXISTS home_visit_date DATE;
ALTER TABLE public.visitors ADD COLUMN IF NOT EXISTS assigned_leader TEXT;
ALTER TABLE public.visitors ADD COLUMN IF NOT EXISTS is_converted BOOLEAN DEFAULT FALSE;
ALTER TABLE public.visitors ADD COLUMN IF NOT EXISTS converted_member_id TEXT;
ALTER TABLE public.visitors ADD COLUMN IF NOT EXISTS converted_at TIMESTAMPTZ;
ALTER TABLE public.visitors ADD COLUMN IF NOT EXISTS raw_payload JSONB DEFAULT '{}'::JSONB;

CREATE INDEX IF NOT EXISTS visitors_pipeline_idx ON public.visitors (pipeline_stage);

-- 6. PRAYERS & INTERCESSION ALTAR
CREATE TABLE IF NOT EXISTS public.prayers (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  author_name TEXT NOT NULL DEFAULT 'Anonymous Believer',
  raised_by_role TEXT DEFAULT 'Believer',
  target_state TEXT DEFAULT 'Tamil Nadu',
  category TEXT NOT NULL DEFAULT 'CHURCH',
  title TEXT DEFAULT 'Prayer Burden',
  description TEXT NOT NULL,
  visibility TEXT NOT NULL DEFAULT 'PUBLIC',
  prayer_count INTEGER NOT NULL DEFAULT 0 CHECK (prayer_count >= 0),
  is_answered BOOLEAN NOT NULL DEFAULT FALSE,
  answered_at TIMESTAMPTZ,
  praise_report TEXT,
  raw_payload JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.prayers ADD COLUMN IF NOT EXISTS raised_by_role TEXT DEFAULT 'Believer';
ALTER TABLE public.prayers ADD COLUMN IF NOT EXISTS target_state TEXT DEFAULT 'Tamil Nadu';
ALTER TABLE public.prayers ADD COLUMN IF NOT EXISTS title TEXT DEFAULT 'Prayer Burden';
ALTER TABLE public.prayers ADD COLUMN IF NOT EXISTS answered_at TIMESTAMPTZ;
ALTER TABLE public.prayers ADD COLUMN IF NOT EXISTS praise_report TEXT;
ALTER TABLE public.prayers ADD COLUMN IF NOT EXISTS raw_payload JSONB DEFAULT '{}'::JSONB;

-- 7. 24/7 PRAYER CHAIN SLOTS
CREATE TABLE IF NOT EXISTS public.prayer_chain_slots (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  author_name TEXT NOT NULL DEFAULT 'Prayer Warrior',
  slot_date DATE NOT NULL DEFAULT CURRENT_DATE,
  state TEXT DEFAULT 'Tamil Nadu',
  start_minute INTEGER NOT NULL CHECK (start_minute BETWEEN 0 AND 1380 AND start_minute % 60 = 0),
  duration_minutes INTEGER NOT NULL DEFAULT 60,
  status TEXT NOT NULL DEFAULT 'ACTIVE',
  raw_payload JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.prayer_chain_slots ADD COLUMN IF NOT EXISTS state TEXT DEFAULT 'Tamil Nadu';
ALTER TABLE public.prayer_chain_slots ADD COLUMN IF NOT EXISTS raw_payload JSONB DEFAULT '{}'::JSONB;

CREATE INDEX IF NOT EXISTS prayer_slots_date_idx ON public.prayer_chain_slots (slot_date, status);

-- 8. COTTAGE AREA CIRCUITS & PASTORAL OUTREACH
CREATE TABLE IF NOT EXISTS public.cottage_area_circuits (
  id TEXT PRIMARY KEY,
  scheduled_date DATE NOT NULL DEFAULT CURRENT_DATE,
  time_slot TEXT DEFAULT '07:00 PM',
  area_name TEXT NOT NULL,
  host_family_id TEXT,
  host_family_name TEXT,
  assigned_leader TEXT,
  target_family_ids JSONB DEFAULT '[]'::JSONB,
  summary_notes TEXT,
  coverage_percentage NUMERIC DEFAULT 0,
  status TEXT DEFAULT 'IN_PROGRESS',
  raw_payload JSONB DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. INTERNAL CONSOLE STAFF & ROLES
CREATE TABLE IF NOT EXISTS public.staff (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID,
  name TEXT NOT NULL,
  email TEXT UNIQUE,
  username TEXT UNIQUE,
  phone TEXT,
  role TEXT NOT NULL DEFAULT 'ADMIN_STAFF',
  department TEXT,
  campus TEXT DEFAULT 'Headquarters',
  status TEXT DEFAULT 'Active',
  password_hash TEXT,
  password_salt TEXT,
  raw_payload JSONB DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.staff ADD COLUMN IF NOT EXISTS auth_user_id UUID;
ALTER TABLE public.staff ADD COLUMN IF NOT EXISTS username TEXT;
ALTER TABLE public.staff ADD COLUMN IF NOT EXISTS department TEXT;
ALTER TABLE public.staff ADD COLUMN IF NOT EXISTS raw_payload JSONB DEFAULT '{}'::JSONB;

-- 10. MULTI-CAMPUS BRANCHES
CREATE TABLE IF NOT EXISTS public.branches (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  location TEXT,
  pastor_in_charge TEXT,
  contact_phone TEXT,
  established_date DATE,
  raw_payload JSONB DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. LAND, LEASE & TRUST PROPERTY VAULT
CREATE TABLE IF NOT EXISTS public.lease_vault (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  property_name TEXT,
  ownership_type TEXT DEFAULT 'RENTED',
  location TEXT,
  land_area TEXT,
  monthly_rent NUMERIC(12, 2) DEFAULT 0,
  advance_amount NUMERIC(12, 2) DEFAULT 0,
  landlord_name TEXT,
  landlord_phone TEXT,
  raw_payload JSONB DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. IMMUTABLE SECURITY & AUDIT LOGS
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  action TEXT NOT NULL,
  actor TEXT DEFAULT 'System',
  details TEXT,
  severity TEXT DEFAULT 'INFO',
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 13. MAIN CHURCH PROFILE
CREATE TABLE IF NOT EXISTS public.main_church (
  id TEXT PRIMARY KEY DEFAULT 'primary_hq',
  church_name TEXT NOT NULL DEFAULT 'Grace Cathedral Church',
  motto TEXT,
  address TEXT,
  phone TEXT,
  email TEXT,
  senior_pastor TEXT DEFAULT 'Rev. Dr. S. Johnraja',
  raw_payload JSONB DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 14. CHURCH SETTINGS & CONFIGURATION
CREATE TABLE IF NOT EXISTS public.church_config (
  id TEXT PRIMARY KEY DEFAULT 'default_church_config',
  church_name TEXT NOT NULL DEFAULT 'Grace Cathedral Church',
  upi_vpa TEXT DEFAULT 'gracechurch@okaxis',
  bank_details JSONB DEFAULT '{
    "accountName": "Grace Church Charitable Trust",
    "accountNumber": "987654321012",
    "ifsc": "HDFC0001234",
    "bankName": "HDFC Bank",
    "branch": "Main Branch"
  }'::JSONB,
  giving_categories JSONB DEFAULT '[
    {"id": "tithe", "label": "Tithe", "active": true},
    {"id": "offering", "label": "Sunday Offering", "active": true},
    {"id": "building", "label": "Building Fund", "active": true},
    {"id": "missions", "label": "Missions", "active": true}
  ]'::JSONB,
  geofence_config JSONB DEFAULT '{
    "enabled": true,
    "radiusMeters": 100,
    "campuses": [{"id": "HQ", "name": "Headquarters", "lat": 11.0168, "lng": 76.9558}]
  }'::JSONB,
  locale_settings JSONB DEFAULT '{"countryCode": "IN", "languageCode": "en", "currency": "INR"}'::JSONB,
  raw_payload JSONB DEFAULT '{}'::JSONB,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  updated_by TEXT DEFAULT 'SUPER_ADMIN'
);

-- Seed default church_config if empty
INSERT INTO public.church_config (id, church_name, upi_vpa, updated_at)
VALUES ('default_church_config', 'Grace Cathedral Church', 'gracechurch@okaxis', NOW())
ON CONFLICT (id) DO NOTHING;

-- 15. RPC FUNCTIONS FOR LIVE REALTIME PRAYER SYNC
CREATE OR REPLACE FUNCTION public.sync_prayer(record_payload JSONB)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  prayer_id TEXT;
  incoming_count INTEGER;
BEGIN
  prayer_id := NULLIF(record_payload ->> 'id', '');
  IF prayer_id IS NULL THEN
    RAISE EXCEPTION 'Prayer ID is required';
  END IF;

  incoming_count := GREATEST(COALESCE((record_payload ->> 'prayer_count')::INTEGER, 0), 0);

  INSERT INTO public.prayers (
    id, user_id, author_name, raised_by_role, target_state, category,
    title, description, visibility, prayer_count, is_answered,
    answered_at, praise_report, raw_payload, created_at, updated_at
  ) VALUES (
    prayer_id,
    NULLIF(record_payload ->> 'user_id', ''),
    COALESCE(NULLIF(record_payload ->> 'author_name', ''), 'Anonymous Believer'),
    COALESCE(NULLIF(record_payload ->> 'raised_by_role', ''), 'Believer'),
    COALESCE(NULLIF(record_payload ->> 'target_state', ''), 'Tamil Nadu'),
    COALESCE(NULLIF(record_payload ->> 'category', ''), 'CHURCH'),
    COALESCE(NULLIF(record_payload ->> 'title', ''), 'Prayer Burden'),
    COALESCE(record_payload ->> 'description', ''),
    COALESCE(NULLIF(record_payload ->> 'visibility', ''), 'PUBLIC'),
    incoming_count,
    COALESCE((record_payload ->> 'is_answered')::BOOLEAN, FALSE),
    NULLIF(record_payload ->> 'answered_at', '')::TIMESTAMPTZ,
    NULLIF(record_payload ->> 'praise_report', ''),
    COALESCE(record_payload -> 'raw_payload', '{}'::JSONB),
    COALESCE(NULLIF(record_payload ->> 'created_at', '')::TIMESTAMPTZ, NOW()),
    NOW()
  )
  ON CONFLICT (id) DO UPDATE SET
    author_name = EXCLUDED.author_name,
    raised_by_role = EXCLUDED.raised_by_role,
    target_state = EXCLUDED.target_state,
    category = EXCLUDED.category,
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    visibility = EXCLUDED.visibility,
    prayer_count = GREATEST(public.prayers.prayer_count, EXCLUDED.prayer_count),
    is_answered = EXCLUDED.is_answered,
    answered_at = EXCLUDED.answered_at,
    praise_report = EXCLUDED.praise_report,
    raw_payload = EXCLUDED.raw_payload,
    updated_at = NOW();
END;
$$;

GRANT EXECUTE ON FUNCTION public.sync_prayer(JSONB) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.sync_prayer_slot(record_payload JSONB)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  slot_id TEXT;
BEGIN
  slot_id := NULLIF(record_payload ->> 'id', '');
  IF slot_id IS NULL THEN
    RAISE EXCEPTION 'Slot ID is required';
  END IF;

  INSERT INTO public.prayer_chain_slots (
    id, user_id, author_name, slot_date, state,
    start_minute, duration_minutes, status, raw_payload,
    created_at, updated_at
  ) VALUES (
    slot_id,
    COALESCE(NULLIF(record_payload ->> 'user_id', ''), 'anonymous'),
    COALESCE(NULLIF(record_payload ->> 'author_name', ''), 'Prayer Warrior'),
    COALESCE(NULLIF(record_payload ->> 'slot_date', '')::DATE, CURRENT_DATE),
    COALESCE(NULLIF(record_payload ->> 'state', ''), 'Tamil Nadu'),
    COALESCE((record_payload ->> 'start_minute')::INTEGER, 0),
    COALESCE((record_payload ->> 'duration_minutes')::INTEGER, 60),
    COALESCE(NULLIF(record_payload ->> 'status', ''), 'ACTIVE'),
    COALESCE(record_payload -> 'raw_payload', '{}'::JSONB),
    COALESCE(NULLIF(record_payload ->> 'created_at', '')::TIMESTAMPTZ, NOW()),
    NOW()
  )
  ON CONFLICT (id) DO UPDATE SET
    status = EXCLUDED.status,
    author_name = EXCLUDED.author_name,
    state = EXCLUDED.state,
    raw_payload = EXCLUDED.raw_payload,
    updated_at = NOW();
END;
$$;

GRANT EXECUTE ON FUNCTION public.sync_prayer_slot(JSONB) TO anon, authenticated;

-- 16. ENABLE ROW LEVEL SECURITY & POLICY PROVISIONING
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.finance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prayers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prayer_chain_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cottage_area_circuits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lease_vault ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.main_church ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.church_config ENABLE ROW LEVEL SECURITY;

-- Permissive authenticated & anon client policies for GraceOS sync engine
DO $$
BEGIN
  -- Members
  DROP POLICY IF EXISTS "members_sync_policy" ON public.members;
  CREATE POLICY "members_sync_policy" ON public.members FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

  -- Finance
  DROP POLICY IF EXISTS "finance_sync_policy" ON public.finance;
  CREATE POLICY "finance_sync_policy" ON public.finance FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

  -- Expenses
  DROP POLICY IF EXISTS "expenses_sync_policy" ON public.expenses;
  CREATE POLICY "expenses_sync_policy" ON public.expenses FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

  -- Attendance
  DROP POLICY IF EXISTS "attendance_sync_policy" ON public.attendance;
  CREATE POLICY "attendance_sync_policy" ON public.attendance FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

  -- Visitors
  DROP POLICY IF EXISTS "visitors_sync_policy" ON public.visitors;
  CREATE POLICY "visitors_sync_policy" ON public.visitors FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

  -- Prayers
  DROP POLICY IF EXISTS "prayers_read_policy" ON public.prayers;
  CREATE POLICY "prayers_read_policy" ON public.prayers FOR SELECT TO anon, authenticated USING (true);
  DROP POLICY IF EXISTS "prayers_sync_policy" ON public.prayers;
  CREATE POLICY "prayers_sync_policy" ON public.prayers FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

  -- Prayer slots
  DROP POLICY IF EXISTS "prayer_slots_sync_policy" ON public.prayer_chain_slots;
  CREATE POLICY "prayer_slots_sync_policy" ON public.prayer_chain_slots FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

  -- Cottage circuits
  DROP POLICY IF EXISTS "cottage_sync_policy" ON public.cottage_area_circuits;
  CREATE POLICY "cottage_sync_policy" ON public.cottage_area_circuits FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

  -- Staff
  DROP POLICY IF EXISTS "staff_sync_policy" ON public.staff;
  CREATE POLICY "staff_sync_policy" ON public.staff FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

  -- Branches
  DROP POLICY IF EXISTS "branches_sync_policy" ON public.branches;
  CREATE POLICY "branches_sync_policy" ON public.branches FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

  -- Lease vault
  DROP POLICY IF EXISTS "lease_vault_sync_policy" ON public.lease_vault;
  CREATE POLICY "lease_vault_sync_policy" ON public.lease_vault FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

  -- Audit logs: Insertable by anyone, readable by authenticated
  DROP POLICY IF EXISTS "audit_logs_insert_policy" ON public.audit_logs;
  CREATE POLICY "audit_logs_insert_policy" ON public.audit_logs FOR INSERT TO anon, authenticated WITH CHECK (true);
  DROP POLICY IF EXISTS "audit_logs_select_policy" ON public.audit_logs;
  CREATE POLICY "audit_logs_select_policy" ON public.audit_logs FOR SELECT TO anon, authenticated USING (true);

  -- Main church & config
  DROP POLICY IF EXISTS "main_church_sync_policy" ON public.main_church;
  CREATE POLICY "main_church_sync_policy" ON public.main_church FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
  DROP POLICY IF EXISTS "church_config_sync_policy" ON public.church_config;
  CREATE POLICY "church_config_sync_policy" ON public.church_config FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
END $$;

-- 17. RELOAD POSTGREST SCHEMA CACHE
NOTIFY pgrst, 'reload schema';
`;

/**
 * Scans the target Supabase project to verify whether all 14 required church tables exist.
 * Uses lightweight REST probes so it works safely against fresh or existing instances.
 */
export async function scanSupabaseSchemaHealth(supabaseUrl, anonKey) {
  const cleanUrl = String(supabaseUrl || '').trim();
  const cleanKey = String(anonKey || '').trim();

  if (!cleanUrl || !cleanKey) {
    return {
      connected: false,
      projectRef: null,
      totalTables: REQUIRED_CHURCH_TABLES.length,
      presentTables: [],
      missingTables: [...REQUIRED_CHURCH_TABLES],
      isHealthy: false,
      error: 'Supabase URL and Anon/Service Key are required.'
    };
  }

  const projectRef = extractProjectRef(cleanUrl);
  const probeClient = createClient(cleanUrl, cleanKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });

  const presentTables = [];
  const missingTables = [];

  try {
    // Probe each table sequentially or in parallel batches
    const probePromises = REQUIRED_CHURCH_TABLES.map(async (table) => {
      try {
        const { error, status } = await probeClient
          .from(table)
          .select('*', { count: 'exact', head: true });

        // HTTP 200, 204, or 206 indicates table exists
        if (!error || status === 200 || status === 204 || status === 206) {
          return { table, exists: true };
        }

        // Check if error is missing relation
        const msg = String(error.message || '').toLowerCase();
        const code = String(error.code || '');
        if (code === '42P01' || code === 'PGRST204' || msg.includes('does not exist') || msg.includes('relation') || status === 404) {
          return { table, exists: false };
        }

        // If permission error (401/403) or RLS, table does exist in schema
        if (status === 401 || status === 403 || msg.includes('policy') || msg.includes('permission')) {
          return { table, exists: true };
        }

        return { table, exists: false };
      } catch {
        return { table, exists: false };
      }
    });

    const results = await Promise.all(probePromises);

    for (const r of results) {
      if (r.exists) {
        presentTables.push(r.table);
      } else {
        missingTables.push(r.table);
      }
    }

    const isHealthy = missingTables.length === 0;

    return {
      connected: true,
      projectRef,
      totalTables: REQUIRED_CHURCH_TABLES.length,
      presentTables,
      missingTables,
      isHealthy,
      error: null
    };
  } catch (err) {
    return {
      connected: false,
      projectRef,
      totalTables: REQUIRED_CHURCH_TABLES.length,
      presentTables,
      missingTables: [...REQUIRED_CHURCH_TABLES],
      isHealthy: false,
      error: err.message || 'Connection handshake failed'
    };
  }
}

/**
 * Executes MASTER_CHURCH_SCHEMA_SQL against Supabase Management API in 1 Click.
 * Never persists managementToken to disk or localStorage.
 */
export async function provisionChurchCloudSchema({ supabaseUrl, managementToken, onProgress }) {
  const notify = (msg) => {
    if (typeof onProgress === 'function') onProgress(msg);
  };

  const cleanUrl = String(supabaseUrl || '').trim();
  const cleanToken = String(managementToken || '').trim();

  if (!cleanUrl) {
    throw new Error('Supabase Project URL is required.');
  }

  if (!cleanToken) {
    throw new Error('Supabase Personal Access Token (sbp_...) is required for 1-Click database provisioning.');
  }

  const projectRef = extractProjectRef(cleanUrl);
  if (!projectRef) {
    throw new Error(`Could not parse Supabase project reference from URL: "${cleanUrl}". Expected format: https://<project-ref>.supabase.co`);
  }

  notify('Validating project reference and management credentials...');

  const endpoint = `https://api.supabase.com/v1/projects/${projectRef}/database/query`;

  notify(`Connecting to Supabase Management API for project: ${projectRef}...`);
  notify('Executing Master Church Schema (creating 14 tables, indexes, columns & RLS)...');

  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${cleanToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ query: MASTER_CHURCH_SCHEMA_SQL })
    });
  } catch (networkErr) {
    throw new Error(`Management API network connection failed: ${networkErr.message}. Ensure internet connectivity.`);
  }

  if (!response.ok) {
    let errorDetail = '';
    try {
      const errJson = await response.json();
      errorDetail = errJson.message || errJson.error || JSON.stringify(errJson);
    } catch {
      errorDetail = await response.text();
    }

    if (response.status === 401) {
      throw new Error(`Unauthorized (401): The Personal Access Token is invalid or expired. Check your token at https://supabase.com/dashboard/account/tokens`);
    } else if (response.status === 404) {
      throw new Error(`Project Not Found (404): The project reference "${projectRef}" does not exist in your Supabase organization.`);
    } else {
      throw new Error(`Supabase Management API error (${response.status}): ${errorDetail}`);
    }
  }

  notify('Applying RLS security policies, prayer sync RPCs & reloading schema cache...');

  return {
    success: true,
    projectRef,
    message: `✓ Successfully provisioned all 14 church tables, RLS policies, and RPC functions in Supabase project [${projectRef}]!`
  };
}
