-- SmartLead: initial schema
-- Save in the repo as: supabase/migrations/20261201090000_init_smartlead.sql
-- Run in: Supabase Dashboard -> SQL Editor -> New query -> paste -> Run

-- 1. Status enum ------------------------------------------------------------
create type public.lead_status as enum (
  'new', 'contacted', 'qualified', 'converted', 'lost'
);

-- 2. Shared trigger: keep updated_at current ---------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 3. leads ------------------------------------------------------------------
create table public.leads (
  id                uuid primary key default gen_random_uuid(),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),

  name              text not null check (char_length(name) between 1 and 120),
  email             text not null
                      check (email = lower(email))
                      check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')
                      check (char_length(email) <= 254),
  phone             text check (char_length(phone) <= 40),
  company           text check (char_length(company) <= 120),
  service_interest  text check (char_length(service_interest) <= 120),
  message           text not null check (char_length(message) between 1 and 5000),

  status            public.lead_status not null default 'new',
  source            text not null default 'website',
  is_demo           boolean not null default false,

  consent_given     boolean not null default false,
  consent_at        timestamptz,

  owner_notified_at timestamptz,
  customer_ack_at   timestamptz,

  metadata          jsonb not null default '{}'::jsonb,

  -- Real leads must carry consent (POPIA); demo rows are exempt.
  constraint leads_consent_required check (consent_given or is_demo)
);

create index leads_status_idx      on public.leads (status);
create index leads_created_at_idx  on public.leads (created_at desc);
create index leads_email_idx       on public.leads (lower(email));

create trigger leads_set_updated_at
  before update on public.leads
  for each row execute function public.set_updated_at();

-- 4. lead_notes -------------------------------------------------------------
create table public.lead_notes (
  id          uuid primary key default gen_random_uuid(),
  lead_id     uuid not null references public.leads (id) on delete cascade,
  body        text not null check (char_length(body) between 1 and 5000),
  created_at  timestamptz not null default now()
);

create index lead_notes_lead_id_idx on public.lead_notes (lead_id, created_at desc);

-- 5. automation_logs --------------------------------------------------------
create table public.automation_logs (
  id          uuid primary key default gen_random_uuid(),
  lead_id     uuid references public.leads (id) on delete set null,
  workflow    text not null,
  step        text not null,
  status      text not null check (status in ('success', 'failed', 'skipped')),
  error       text,
  created_at  timestamptz not null default now()
);

create index automation_logs_lead_id_idx on public.automation_logs (lead_id, created_at desc);
create index automation_logs_status_idx  on public.automation_logs (status, created_at desc);

-- 6. Row Level Security -----------------------------------------------------
alter table public.leads           enable row level security;
alter table public.lead_notes      enable row level security;
alter table public.automation_logs enable row level security;

-- Defence in depth: the anonymous role gets no table privileges at all.
revoke all on public.leads           from anon;
revoke all on public.lead_notes      from anon;
revoke all on public.automation_logs from anon;

-- The signed-in admin (the only user, because public signups are disabled)
-- can read and update leads, manage notes, and read logs.
-- INSERT on leads and all writes to automation_logs happen only through the
-- service role (server-side), which bypasses RLS.
create policy "admin can read leads"
  on public.leads for select to authenticated using (true);

create policy "admin can update leads"
  on public.leads for update to authenticated using (true) with check (true);

create policy "admin can read notes"
  on public.lead_notes for select to authenticated using (true);

create policy "admin can add notes"
  on public.lead_notes for insert to authenticated with check (true);

create policy "admin can delete notes"
  on public.lead_notes for delete to authenticated using (true);

create policy "admin can read automation logs"
  on public.automation_logs for select to authenticated using (true);
