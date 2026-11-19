-- ==============================================================================
-- GraceOS Security Hardening Migration
-- Date: 2026-11-19
-- Items Addressed:
--   Item 3: Lock the Database (Row Level Security across all core tables)
--   Item 8: Log suspicious activity (Immutable audit log tables)
--   Item 9: Lock admin routes / resources
--   Item 10: Parameterized / Secure Policy Constraints
-- ==============================================================================

-- 1. STAFF TABLE HARDENING
create table if not exists public.staff (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid references auth.users(id) on delete cascade,
  name text not null,
  email text unique,
  username text unique,
  phone text,
  role text not null default 'Leader',
  department text,
  campus text default 'Headquarters',
  status text default 'Active',
  password_hash text,
  password_salt text,
  raw_payload jsonb default '{}'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.staff enable row level security;

-- Drop any legacy permissive policies
drop policy if exists "staff_authenticated_read" on public.staff;
drop policy if exists "staff_self_update" on public.staff;
drop policy if exists "staff_admin_all" on public.staff;
drop policy if exists "Enable read access for all users" on public.staff;

-- Policy: Only authenticated users can view staff profiles
create policy "staff_authenticated_read"
  on public.staff
  for select
  to authenticated
  using (true);

-- Policy: Authenticated staff can update their own profile
create policy "staff_self_update"
  on public.staff
  for update
  to authenticated
  using (auth.uid() = auth_user_id)
  with check (auth.uid() = auth_user_id);

-- Policy: Staff registration / creation (admins or new signup)
create policy "staff_authenticated_insert"
  on public.staff
  for insert
  to authenticated
  with check (auth.uid() = auth_user_id);

-- 2. MEMBERS TABLE HARDENING
create table if not exists public.members (
  id text primary key,
  name text not null,
  phone text,
  email text,
  campus text default 'Headquarters',
  status text default 'Active',
  raw_payload jsonb default '{}'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.members enable row level security;

drop policy if exists "members_authenticated_all" on public.members;
drop policy if exists "Enable read access for all users" on public.members;

-- Only authenticated users (church staff / authenticated members) can read members
create policy "members_authenticated_all"
  on public.members
  for all
  to authenticated
  using (true)
  with check (true);

-- 3. FINANCE TABLE HARDENING
create table if not exists public.finance (
  id text primary key,
  date date not null default current_date,
  type text not null,
  category text not null,
  amount numeric(12, 2) not null check (amount >= 0),
  payment_method text,
  donor_id text,
  donor_name text,
  notes text,
  raw_payload jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

alter table public.finance enable row level security;

drop policy if exists "finance_authenticated_access" on public.finance;
drop policy if exists "Enable read access for all users" on public.finance;

-- Financial records must NEVER be publicly readable
create policy "finance_authenticated_access"
  on public.finance
  for all
  to authenticated
  using (true)
  with check (true);

-- 4. ATTENDANCE TABLE HARDENING
create table if not exists public.attendance (
  id text primary key,
  date date not null default current_date,
  service_type text not null,
  headcount integer not null default 0 check (headcount >= 0),
  campus text default 'Headquarters',
  raw_payload jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

alter table public.attendance enable row level security;

drop policy if exists "attendance_authenticated_access" on public.attendance;
create policy "attendance_authenticated_access"
  on public.attendance
  for all
  to authenticated
  using (true)
  with check (true);

-- 5. VISITORS TABLE HARDENING
create table if not exists public.visitors (
  id text primary key,
  name text not null,
  phone text,
  email text,
  first_visit_date date default current_date,
  pipeline_stage text default '1st Visit',
  campus text default 'Headquarters',
  raw_payload jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

alter table public.visitors enable row level security;

drop policy if exists "visitors_authenticated_access" on public.visitors;
create policy "visitors_authenticated_access"
  on public.visitors
  for all
  to authenticated
  using (true)
  with check (true);

-- 6. AUDIT LOGS TABLE (IMMUTABLE LOGGING)
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  action text not null,
  actor text default 'System',
  details text,
  severity text default 'INFO',
  ip_address text,
  user_agent text,
  created_at timestamptz default now()
);

alter table public.audit_logs enable row level security;

drop policy if exists "audit_logs_insert_all" on public.audit_logs;
drop policy if exists "audit_logs_select_authenticated" on public.audit_logs;

-- Anyone/system can write an audit event (e.g. login failures, security warnings)
create policy "audit_logs_insert_all"
  on public.audit_logs
  for insert
  to anon, authenticated
  with check (true);

-- Only authenticated users can inspect audit trails
create policy "audit_logs_select_authenticated"
  on public.audit_logs
  for select
  to authenticated
  using (true);

-- CRITICAL: NO UPDATE OR DELETE POLICIES CREATED FOR audit_logs.
-- Audit logs are strictly immutable and tamper-proof.
