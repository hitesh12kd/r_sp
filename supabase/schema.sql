-- ============================================================================
-- A Surprise For You (New Year 2027) — Supabase Database Schema & RLS
-- Run this entire file in your Supabase Dashboard → SQL Editor.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- Optional allowlist table for admin accounts (defense-in-depth alongside
-- ADMIN_EMAILS environment variable and app_metadata.role = 'admin').
-- ----------------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

drop policy if exists "Admins can view own admin record" on public.admin_users;
create policy "Admins can view own admin record"
  on public.admin_users
  for select
  to authenticated
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- Table 1: date_responses
-- NOTE: No 'long_drive' option exists anywhere by design.
-- ----------------------------------------------------------------------------
create table if not exists public.date_responses (
  id uuid primary key default gen_random_uuid(),
  selected_date date not null check (selected_date >= date '2027-01-01' and selected_date <= date '2027-12-31'),
  activity text not null check (activity in ('cafe', 'movie', 'dinner', 'surprise')),
  favourite_food text not null default '' check (char_length(favourite_food) <= 160),
  personal_message text not null default '' check (char_length(personal_message) <= 1500),
  invitation_choice text not null default 'yes' check (invitation_choice in ('yes', 'obviously_yes', 'tell_me_more')),
  submission_key uuid unique not null,
  submitted_at timestamptz not null default now()
);

create index if not exists idx_date_responses_submitted_at
  on public.date_responses (submitted_at desc);

-- ----------------------------------------------------------------------------
-- Table 2: proposal_responses
-- ----------------------------------------------------------------------------
create table if not exists public.proposal_responses (
  id uuid primary key default gen_random_uuid(),
  answer text not null check (answer in ('yes', 'need_time')),
  personal_message text not null default '' check (char_length(personal_message) <= 2000),
  submission_key uuid unique not null,
  submitted_at timestamptz not null default now()
);

create index if not exists idx_proposal_responses_submitted_at
  on public.proposal_responses (submitted_at desc);

-- ----------------------------------------------------------------------------
-- Row Level Security (RLS)
-- Public visitors (anon) have ZERO direct read/write access.
-- All public writes go through server-side Next.js API routes using
-- SUPABASE_SERVICE_ROLE_KEY (with Zod validation, rate-limiting & idempotency).
-- Only authenticated admins can SELECT responses.
-- ----------------------------------------------------------------------------
alter table public.date_responses enable row level security;
alter table public.proposal_responses enable row level security;

revoke all on public.date_responses from anon;
revoke all on public.proposal_responses from anon;
revoke all on public.admin_users from anon;

-- Ensure existing partial tables (if created manually earlier) have required columns
alter table public.date_responses
  add column if not exists invitation_choice text not null default 'yes',
  add column if not exists submission_key uuid unique;

alter table public.proposal_responses
  add column if not exists submission_key uuid unique;

-- Explicit grants for server service_role & authenticated admin reads
grant usage on schema public to anon, authenticated, service_role;
grant all on public.date_responses to service_role;
grant all on public.proposal_responses to service_role;
grant all on public.admin_users to service_role;
grant select on public.date_responses to authenticated;
grant select on public.proposal_responses to authenticated;
grant select on public.admin_users to authenticated;

-- Reload PostgREST schema cache immediately
notify pgrst, 'reload schema';

-- Authenticated admin SELECT policies
drop policy if exists "Only admins can read date_responses" on public.date_responses;
create policy "Only admins can read date_responses"
  on public.date_responses
  for select
  to authenticated
  using (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    or exists (
      select 1 from public.admin_users a where a.user_id = auth.uid()
    )
  );

drop policy if exists "Only admins can read proposal_responses" on public.proposal_responses;
create policy "Only admins can read proposal_responses"
  on public.proposal_responses
  for select
  to authenticated
  using (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    or exists (
      select 1 from public.admin_users a where a.user_id = auth.uid()
    )
  );

-- ----------------------------------------------------------------------------
-- After creating your admin user in Supabase Auth → Users, run this (replace
-- with your real email) to authorize them for RLS as well as ADMIN_EMAILS:
--
--   insert into public.admin_users (user_id, email)
--   select id, email from auth.users where email = 'you@example.com'
--   on conflict (user_id) do nothing;
--
-- ----------------------------------------------------------------------------
