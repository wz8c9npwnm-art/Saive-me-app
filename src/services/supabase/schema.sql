-- ============================================================================
-- sAIve me — Supabase PostgreSQL Schema & Backend RBAC Enforcement
-- Status: Apply in Supabase SQL Editor (or via Supabase CLI migrations)
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Institutions (Nigerian Tertiary Institutions)
create table if not exists public.institutions (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  short_name text not null,
  institution_type text not null check (
    institution_type in ('university', 'polytechnic', 'college_of_education')
  ),
  state text not null,
  emergency_phone text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. User Profiles (1:1 with auth.users)
-- Passwords are NEVER stored here; Supabase Auth stores hashed credentials in auth.users.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  role text not null default 'student' check (
    role in ('student', 'responder', 'campus_admin', 'super_admin')
  ),
  institution_id uuid references public.institutions(id) on delete set null,
  institution_name text,
  department text,
  matric_number text,
  faculty text,
  phone_number text,
  terms_accepted_at timestamptz,
  privacy_policy_version text,
  location_sharing_consent boolean not null default false,
  location_consent_updated_at timestamptz,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Trusted / Emergency Contacts
create table if not exists public.trusted_contacts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  full_name text not null,
  relationship text not null,
  phone_number text not null,
  email text,
  priority_order smallint not null default 1 check (priority_order between 1 and 5),
  receives_location_share boolean not null default false,
  receives_sos_alerts boolean not null default true,
  is_verified boolean not null default false,
  created_at timestamptz not null default now()
);

-- 4. Emergency Alerts (SOS & Incident Reports)
create table if not exists public.emergency_alerts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete restrict,
  institution_id uuid not null references public.institutions(id) on delete restrict,
  alert_type text not null check (
    alert_type in (
      'sos_immediate',
      'unsafe_environment',
      'medical_assistance',
      'escort_request',
      'check_in_missed'
    )
  ),
  severity text not null default 'high' check (
    severity in ('low', 'moderate', 'high', 'critical')
  ),
  status text not null default 'triggered' check (
    status in ('draft', 'triggered', 'acknowledged', 'responding', 'resolved', 'cancelled')
  ),
  latitude double precision,
  longitude double precision,
  accuracy_meters real,
  note text,
  resolution_note text,
  acknowledged_by uuid references public.profiles(id) on delete set null,
  acknowledged_at timestamptz,
  resolved_by uuid references public.profiles(id) on delete set null,
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);

-- 5. Time-Boxed Location Share Sessions (STRICT student-only private table)
-- Administrators and security personnel are NEVER granted SELECT access to private share sessions.
create table if not exists public.location_share_sessions (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  share_token_hash text not null unique,
  expires_at timestamptz not null,
  is_active boolean not null default true,
  last_latitude double precision,
  last_longitude double precision,
  last_recorded_at timestamptz,
  created_at timestamptz not null default now()
);

-- 6. Verified Campus Safe Zones
create table if not exists public.safe_zones (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  name text not null,
  category text not null check (
    category in ('security_post', 'health_centre', 'main_gate', 'lit_walkway')
  ),
  description text,
  latitude double precision,
  longitude double precision,
  hours_of_operation text not null default '24 hours',
  created_at timestamptz not null default now()
);

-- 7. Safety Resources (Emergency hotlines, guides, campus safety procedures)
create table if not exists public.safety_resources (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid references public.institutions(id) on delete cascade,
  title text not null,
  category text not null check (
    category in ('hotline', 'guide', 'health_support', 'security_desk', 'policy')
  ),
  summary text not null,
  contact_value text,
  is_published boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 8. Notification Delivery Records (Audit trail of SMS / Push / Email alert dispatch)
create table if not exists public.notification_deliveries (
  id uuid primary key default gen_random_uuid(),
  alert_id uuid references public.emergency_alerts(id) on delete set null,
  institution_id uuid references public.institutions(id) on delete set null,
  channel text not null check (channel in ('sms', 'push', 'email')),
  recipient_role text not null,
  recipient_masked text not null,
  delivery_status text not null check (
    delivery_status in ('queued', 'sent', 'delivered', 'failed')
  ),
  provider_reference text,
  error_summary text,
  created_at timestamptz not null default now()
);

-- 9. ARIA Safety Guidance Conversations
create table if not exists public.aria_conversations (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  title text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.aria_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.aria_conversations(id) on delete cascade,
  sender text not null check (sender in ('student', 'aria')),
  content text not null,
  created_at timestamptz not null default now()
);

-- 10. Role Change Audit Log (Append-only, Super Admin readable)
create table if not exists public.role_audit_log (
  id uuid primary key default gen_random_uuid(),
  target_user_id uuid not null references public.profiles(id) on delete cascade,
  changed_by uuid references auth.users(id) on delete set null,
  previous_role text not null,
  new_role text not null,
  created_at timestamptz not null default now()
);

-- 11. Operational Admin Audit Log (Append-only)
create table if not exists public.admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  actor_role text,
  institution_id uuid references public.institutions(id) on delete set null,
  action text not null,
  target_type text not null,
  target_id text,
  summary text not null,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- Authoritative Backend RBAC Helper Functions (Security Definer)
-- ============================================================================

create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.current_user_institution_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select institution_id from public.profiles where id = auth.uid();
$$;

-- Prevent clients from escalating their own role or changing campus scope.
create or replace function public.enforce_profile_security()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  actor_role text;
begin
  if auth.role() = 'service_role' then
    new.updated_at := now();
    return new;
  end if;

  actor_role := public.current_user_role();

  if tg_op = 'UPDATE' then
    if new.role is distinct from old.role then
      if actor_role is distinct from 'super_admin' then
        raise exception 'Only super administrators may modify account roles.';
      end if;
      insert into public.role_audit_log (target_user_id, changed_by, previous_role, new_role)
      values (new.id, auth.uid(), old.role, new.role);
    end if;

    if new.institution_id is distinct from old.institution_id
       and actor_role not in ('super_admin', 'campus_admin') then
      raise exception 'Insufficient permissions to change institution assignment.';
    end if;
  end if;

  if new.location_sharing_consent is distinct from old.location_sharing_consent then
    new.location_consent_updated_at := now();
  end if;

  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_enforce_profile_security on public.profiles;
create trigger trg_enforce_profile_security
  before update on public.profiles
  for each row execute function public.enforce_profile_security();

-- Audit every emergency alert lifecycle transition automatically on the backend.
create or replace function public.audit_emergency_alert_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'UPDATE' and new.status is distinct from old.status then
    if new.status = 'acknowledged' and new.acknowledged_at is null then
      new.acknowledged_at := now();
      new.acknowledged_by := auth.uid();
    end if;
    if new.status = 'resolved' and new.resolved_at is null then
      new.resolved_at := now();
      new.resolved_by := auth.uid();
    end if;

    insert into public.admin_audit_log (
      actor_id,
      actor_role,
      institution_id,
      action,
      target_type,
      target_id,
      summary
    )
    values (
      auth.uid(),
      public.current_user_role(),
      new.institution_id,
      'incident_status_updated',
      'emergency_alert',
      new.id::text,
      'Status changed from ' || old.status || ' to ' || new.status
    );
  end if;
  return new;
end;
$$;

drop trigger if exists trg_audit_emergency_alert_change on public.emergency_alerts;
create trigger trg_audit_emergency_alert_change
  before update on public.emergency_alerts
  for each row execute function public.audit_emergency_alert_change();

-- Provision a student profile atomically when Supabase Auth creates a user.
-- ALWAYS forces role = 'student', ignoring any client-supplied role metadata.
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  consent_loc boolean := coalesce((meta ->> 'location_sharing_consent')::boolean, false);
  emergency_name text := nullif(trim(coalesce(meta ->> 'emergency_contact_name', '')), '');
  emergency_phone text := nullif(trim(coalesce(meta ->> 'emergency_contact_phone', '')), '');
  emergency_rel text := nullif(trim(coalesce(meta ->> 'emergency_contact_relationship', '')), '');
begin
  insert into public.profiles (
    id,
    email,
    full_name,
    role,
    institution_name,
    department,
    matric_number,
    phone_number,
    terms_accepted_at,
    privacy_policy_version,
    location_sharing_consent,
    location_consent_updated_at,
    onboarding_completed
  )
  values (
    new.id,
    new.email,
    coalesce(nullif(trim(meta ->> 'full_name'), ''), split_part(new.email, '@', 1)),
    'student',
    nullif(trim(meta ->> 'institution_name'), ''),
    nullif(trim(meta ->> 'department'), ''),
    nullif(trim(meta ->> 'matric_number'), ''),
    nullif(trim(meta ->> 'phone_number'), ''),
    case when coalesce((meta ->> 'terms_accepted')::boolean, false) then now() else null end,
    nullif(trim(meta ->> 'privacy_policy_version'), ''),
    consent_loc,
    case when consent_loc then now() else null end,
    false
  )
  on conflict (id) do nothing;

  if emergency_name is not null and emergency_phone is not null then
    insert into public.trusted_contacts (
      student_id,
      full_name,
      relationship,
      phone_number,
      priority_order,
      receives_location_share,
      receives_sos_alerts
    )
    values (
      new.id,
      emergency_name,
      coalesce(emergency_rel, 'Family / Guardian'),
      emergency_phone,
      1,
      consent_loc,
      true
    );
  end if;

  return new;
end;
$$;

drop trigger if exists trg_on_auth_user_created on auth.users;
create trigger trg_on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

-- Restricted view for authorised active emergency locations only.
-- Never exposes private location_share_sessions or resolved/cancelled alert coordinates.
create or replace view public.active_emergency_locations
with (security_invoker = true) as
select
  a.id,
  a.institution_id,
  a.alert_type,
  a.severity,
  a.status,
  a.latitude,
  a.longitude,
  a.accuracy_meters,
  a.note,
  a.created_at
from public.emergency_alerts a
where a.status in ('triggered', 'acknowledged', 'responding')
  and a.latitude is not null
  and a.longitude is not null;

-- ============================================================================
-- Row Level Security (RLS) Policies — Enforced on the Database Layer
-- ============================================================================

alter table public.institutions enable row level security;
alter table public.profiles enable row level security;
alter table public.trusted_contacts enable row level security;
alter table public.emergency_alerts enable row level security;
alter table public.location_share_sessions enable row level security;
alter table public.safe_zones enable row level security;
alter table public.safety_resources enable row level security;
alter table public.notification_deliveries enable row level security;
alter table public.aria_conversations enable row level security;
alter table public.aria_messages enable row level security;
alter table public.role_audit_log enable row level security;
alter table public.admin_audit_log enable row level security;

-- Institutions
create policy "Public read active institutions"
  on public.institutions for select
  using (is_active = true);

create policy "Super admins manage institutions"
  on public.institutions for all
  to authenticated
  using (public.current_user_role() = 'super_admin')
  with check (public.current_user_role() = 'super_admin');

-- Profiles (university-level separation for campus_admin; responders see only own profile)
create policy "Users read authorised profiles"
  on public.profiles for select
  to authenticated
  using (
    auth.uid() = id
    or public.current_user_role() = 'super_admin'
    or (
      public.current_user_role() = 'campus_admin'
      and institution_id is not null
      and institution_id = public.current_user_institution_id()
    )
  );

create policy "Users update own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id or public.current_user_role() = 'super_admin')
  with check (auth.uid() = id or public.current_user_role() = 'super_admin');

-- Trusted Contacts (strict student-only owner access)
create policy "Students manage own trusted contacts"
  on public.trusted_contacts for all
  to authenticated
  using (auth.uid() = student_id)
  with check (auth.uid() = student_id);

-- Emergency Alerts (university-level separation)
create policy "Authorized read emergency alerts"
  on public.emergency_alerts for select
  to authenticated
  using (
    auth.uid() = student_id
    or public.current_user_role() = 'super_admin'
    or (
      public.current_user_role() in ('campus_admin', 'responder')
      and institution_id = public.current_user_institution_id()
    )
  );

create policy "Students create own alerts"
  on public.emergency_alerts for insert
  to authenticated
  with check (auth.uid() = student_id and public.current_user_role() = 'student');

create policy "Responders and admins update institution alerts"
  on public.emergency_alerts for update
  to authenticated
  using (
    public.current_user_role() = 'super_admin'
    or (
      public.current_user_role() in ('campus_admin', 'responder')
      and institution_id = public.current_user_institution_id()
    )
  )
  with check (
    public.current_user_role() = 'super_admin'
    or (
      public.current_user_role() in ('campus_admin', 'responder')
      and institution_id = public.current_user_institution_id()
    )
  );

-- Location Share Sessions (strict student ownership; NEVER exposed to admins)
create policy "Students read own location sessions"
  on public.location_share_sessions for select
  to authenticated
  using (auth.uid() = student_id);

create policy "Students insert consented location sessions"
  on public.location_share_sessions for insert
  to authenticated
  with check (
    auth.uid() = student_id
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.location_sharing_consent = true
    )
  );

create policy "Students update own location sessions"
  on public.location_share_sessions for update
  to authenticated
  using (auth.uid() = student_id)
  with check (auth.uid() = student_id);

create policy "Students delete own location sessions"
  on public.location_share_sessions for delete
  to authenticated
  using (auth.uid() = student_id);

-- Safe Zones
create policy "Authenticated read campus safe zones"
  on public.safe_zones for select
  to authenticated
  using (true);

create policy "Campus admins manage own safe zones"
  on public.safe_zones for all
  to authenticated
  using (
    public.current_user_role() = 'super_admin'
    or (
      public.current_user_role() = 'campus_admin'
      and institution_id = public.current_user_institution_id()
    )
  )
  with check (
    public.current_user_role() = 'super_admin'
    or (
      public.current_user_role() = 'campus_admin'
      and institution_id = public.current_user_institution_id()
    )
  );

-- Safety Resources
create policy "Authenticated read published safety resources"
  on public.safety_resources for select
  to authenticated
  using (
    (is_published = true and (institution_id is null or institution_id = public.current_user_institution_id()))
    or public.current_user_role() = 'super_admin'
    or (
      public.current_user_role() = 'campus_admin'
      and institution_id = public.current_user_institution_id()
    )
  );

create policy "Admins manage safety resources"
  on public.safety_resources for all
  to authenticated
  using (
    public.current_user_role() = 'super_admin'
    or (
      public.current_user_role() = 'campus_admin'
      and institution_id = public.current_user_institution_id()
    )
  )
  with check (
    public.current_user_role() = 'super_admin'
    or (
      public.current_user_role() = 'campus_admin'
      and institution_id = public.current_user_institution_id()
    )
  );

-- Notification Delivery Records (read-only to authorised admins)
create policy "Authorized admins read notification deliveries"
  on public.notification_deliveries for select
  to authenticated
  using (
    public.current_user_role() = 'super_admin'
    or (
      public.current_user_role() = 'campus_admin'
      and institution_id = public.current_user_institution_id()
    )
  );

-- ARIA Conversations & Messages (strict student privacy)
create policy "Students manage own ARIA conversations"
  on public.aria_conversations for all
  to authenticated
  using (auth.uid() = student_id)
  with check (auth.uid() = student_id);

create policy "Students read and write own ARIA messages"
  on public.aria_messages for all
  to authenticated
  using (
    exists (
      select 1 from public.aria_conversations c
      where c.id = conversation_id and c.student_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.aria_conversations c
      where c.id = conversation_id and c.student_id = auth.uid()
    )
  );

-- Audit Logs (read-only append-only logs)
create policy "Super admins read role audit log"
  on public.role_audit_log for select
  to authenticated
  using (public.current_user_role() = 'super_admin');

create policy "Authorized admins read admin audit log"
  on public.admin_audit_log for select
  to authenticated
  using (
    public.current_user_role() = 'super_admin'
    or (
      public.current_user_role() = 'campus_admin'
      and institution_id = public.current_user_institution_id()
    )
  );

create policy "Authenticated admins insert admin audit entries"
  on public.admin_audit_log for insert
  to authenticated
  with check (
    actor_id = auth.uid()
    and public.current_user_role() in ('super_admin', 'campus_admin', 'responder')
  );
