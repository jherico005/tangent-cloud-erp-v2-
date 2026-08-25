-- ============================================================
-- Tangent ERP — full schema
-- Run once in Supabase SQL Editor (Project → SQL Editor → New query)
-- ============================================================

create extension if not exists "uuid-ossp";

-- ---------- Tables ----------

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  role text default 'member',
  created_at timestamptz default now()
);

create table if not exists public.products (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  sku text unique not null,
  stock integer not null default 0,
  unit_price numeric(10,2) not null default 0,
  created_at timestamptz default now()
);

create table if not exists public.jobs (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  status text not null default 'open', -- open | in_progress | done
  assigned_to uuid references public.users(id),
  created_at timestamptz default now()
);

create table if not exists public.messages (
  id uuid primary key default uuid_generate_v4(),
  content text not null,
  sender_id uuid references public.users(id),
  created_at timestamptz default now()
);

-- Dispatching module: field service requests queued for assignment.
create table if not exists public.service_requests (
  id uuid primary key default uuid_generate_v4(),
  srn text unique not null,
  merchant_name text not null,
  merchant_address text,
  city_municipality text,
  province text,
  area text,               -- e.g. NCR, LUZON, VISAYAS, MINDANAO
  sector text,              -- e.g. METRO MANILA, SOUTH LUZON
  request_category text,    -- e.g. INSTALLATION REQUEST, REPLACEMENT REQUEST
  account_name text,        -- e.g. GCASH, MAYA, JFC, PETRON
  project_name text,
  requestor text,
  status text not null default 'pending_dispatch',
    -- pending_dispatch | dispatched | completed
  assigned_to uuid references public.users(id),
  created_at timestamptz default now()
);

create index if not exists service_requests_status_idx on public.service_requests(status);

-- Audit trail for every action taken on a service request.
create table if not exists public.audit_logs (
  id uuid primary key default uuid_generate_v4(),
  srn text not null,
  action text not null,        -- e.g. FT Dispatched, SRN Released, eFSR Submitted
  performed_by text,
  details text,
  category text,                -- e.g. Dispatch, Release, eFSR
  created_at timestamptz default now()
);

-- Electronic field service reports.
create table if not exists public.efsr_reports (
  id uuid primary key default uuid_generate_v4(),
  fsr_code text unique not null,
  srn text not null,
  account_code text,
  servicing_status text,        -- e.g. Successful, Unsuccessful
  terminal_status text,
  serial_number text,
  po_serial_number text,
  merchant_name text,
  field_technician text,
  serviced_date date,
  time_completed text,
  created_at timestamptz default now()
);

-- Terminal inventory movement (warehouse <-> field).
create table if not exists public.ims_logs (
  id uuid primary key default uuid_generate_v4(),
  serial_number text not null,
  terminal_model text,
  account text,
  movement_type text,           -- e.g. Outbound to Dispatch, Returned
  released_to text,
  verified_by text,
  created_at timestamptz default now()
);

-- Daily POS staging / key-injection prep before dispatch.
create table if not exists public.pos_prep_logs (
  id uuid primary key default uuid_generate_v4(),
  srn text not null,
  model text,
  serial_number text,
  sim_card_no text,
  account text,
  prep_status text default 'packed',
  prepped_by text,
  prepped_on date default current_date,
  created_at timestamptz default now()
);

-- Merchant support tickets (post-install issues).
create table if not exists public.support_tickets (
  id uuid primary key default uuid_generate_v4(),
  ticket_no text unique not null,
  srn text,
  merchant_name text,
  issue_category text,
  status text default 'open',   -- open | resolved
  handled_by text,
  created_at timestamptz default now()
);

-- ---------- Row Level Security ----------
-- Demo-permissive policies for getting the app running end-to-end.
-- Before going further than a demo, replace `using (true)` with
-- `using (auth.uid() is not null)` or role/organization-scoped checks.

alter table public.users enable row level security;
alter table public.products enable row level security;
alter table public.jobs enable row level security;
alter table public.messages enable row level security;

drop policy if exists "users_select" on public.users;
create policy "users_select" on public.users for select using (true);
drop policy if exists "users_upsert" on public.users;
create policy "users_upsert" on public.users for insert with check (true);
drop policy if exists "users_update" on public.users;
create policy "users_update" on public.users for update using (true);

drop policy if exists "products_all" on public.products;
create policy "products_select" on public.products for select using (true);
create policy "products_insert" on public.products for insert with check (true);
create policy "products_update" on public.products for update using (true);

drop policy if exists "jobs_select" on public.jobs;
create policy "jobs_select" on public.jobs for select using (true);
create policy "jobs_insert" on public.jobs for insert with check (true);
create policy "jobs_update" on public.jobs for update using (true);

drop policy if exists "messages_select" on public.messages;
create policy "messages_select" on public.messages for select using (true);
create policy "messages_insert" on public.messages for insert with check (true);

alter table public.service_requests enable row level security;
drop policy if exists "service_requests_select" on public.service_requests;
create policy "service_requests_select" on public.service_requests for select using (true);
create policy "service_requests_insert" on public.service_requests for insert with check (true);
create policy "service_requests_update" on public.service_requests for update using (true);

alter table public.audit_logs enable row level security;
create policy "audit_logs_select" on public.audit_logs for select using (true);
create policy "audit_logs_insert" on public.audit_logs for insert with check (true);

alter table public.efsr_reports enable row level security;
create policy "efsr_reports_select" on public.efsr_reports for select using (true);
create policy "efsr_reports_insert" on public.efsr_reports for insert with check (true);

alter table public.ims_logs enable row level security;
create policy "ims_logs_select" on public.ims_logs for select using (true);
create policy "ims_logs_insert" on public.ims_logs for insert with check (true);

alter table public.pos_prep_logs enable row level security;
create policy "pos_prep_logs_select" on public.pos_prep_logs for select using (true);
create policy "pos_prep_logs_insert" on public.pos_prep_logs for insert with check (true);

alter table public.support_tickets enable row level security;
create policy "support_tickets_select" on public.support_tickets for select using (true);
create policy "support_tickets_insert" on public.support_tickets for insert with check (true);
create policy "support_tickets_update" on public.support_tickets for update using (true);

-- ---------- Realtime ----------
-- Without this, INSERT/UPDATE events never reach subscribed clients even
-- though RLS and the websocket connection are both fine.

alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.products;
alter publication supabase_realtime add table public.jobs;
alter publication supabase_realtime add table public.users;
alter publication supabase_realtime add table public.service_requests;

-- ---------- Auth sync trigger ----------
-- Mirrors every new auth.users signup into public.users automatically.

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------- Seed data (optional, safe to delete) ----------

insert into public.products (name, sku, stock, unit_price) values
  ('Cable Ties (100pk)', 'CBL-100', 3, 120.00),
  ('Safety Helmet', 'SFT-HLM', 22, 450.00),
  ('Multimeter', 'TL-MM01', 8, 890.00)
on conflict (sku) do nothing;

insert into public.service_requests
  (srn, merchant_name, merchant_address, city_municipality, province, area, sector, request_category, account_name, status) values
  ('SO-0026451', 'MISTRAL BRANCH', '32ND ST CORNER 9TH AVE, BONI', 'TAGUIG', 'METRO MANILA', 'NCR', 'MANILA', 'INSTALLATION REQUEST', 'GCASH', 'pending_dispatch'),
  ('SO-0026452', 'FITNESSHOOD GYM 01', 'LGF BLDG B SM MEGAMALL', 'MANDALUYONG', 'METRO MANILA', 'NCR', 'MANILA', 'REPLACEMENT REQUEST', 'MAYA', 'pending_dispatch'),
  ('SO-0026453', 'JOLLIBEE - BGC METROPARK', 'ORTIGAS AVE GREENHILLS SHOP.', 'SAN JUAN', 'METRO MANILA', 'NCR', 'MANILA', 'PREVENTIVE MAINTENANCE CHECK', 'JFC', 'dispatched'),
  ('SO-0026454', 'PETRON STATION - EDSA CUBAO', 'EDSA CORNER MAIN AVE CUBAO', 'QUEZON CITY', 'METRO MANILA', 'NCR', 'MANILA', 'OUTDOOR TERMINAL INSTALLATION', 'PETRON', 'completed'),
  ('SO-0026455', 'PNB MAIN BRANCH - ESCOLTA', 'ESCOLTA ST, BINONDO, MANILA', 'MANILA', 'METRO MANILA', 'NCR', 'MANILA', 'BANK BRANCH REPLACEMENT', 'PNB', 'pending_dispatch')
on conflict (srn) do nothing;

insert into public.audit_logs (srn, action, performed_by, details, category) values
  ('2026SWP0019342', 'FT Dispatched', 'Carlos Mendoza', 'Dispatched to field technician for priority service.', 'Dispatch'),
  ('2026INS0018216', 'SRN Released to Dispatcher', 'System Auto-Sync', 'SRN released from POSPrep module after key injection.', 'Release'),
  ('2026PNT0018920', 'FT Assigned', 'Jherico Pantaleon', 'Assigned field technician for South Luzon route.', 'Dispatch'),
  ('2026PUP0017890', 'eFSR Submitted', 'Mark Lester Santos', 'Submitted electronic report with merchant signature.', 'eFSR');

insert into public.efsr_reports
  (fsr_code, srn, account_code, servicing_status, serial_number, merchant_name, field_technician, serviced_date, time_completed) values
  ('2609254431', '2026INS0015870', 'JWS', 'Unsuccessful', 'PX-90182811', 'JB0623 NAGA PANGANIBAN', 'Magat, Stephen Matubis', '2026-07-28', '02:56 PM')
on conflict (fsr_code) do nothing;

insert into public.ims_logs (serial_number, terminal_model, account, movement_type, released_to, verified_by) values
  ('PX-90182811', 'Pax A920 Pro', 'SBIS, PNB', 'Outbound to Dispatch', 'Ramon Dela Cruz (FT-101)', 'Warehouse Custodian - Mario'),
  ('PX-1029384', 'Pax S90', 'METROBANK', 'Returned', 'Batangas Vault', 'Mark Lester Santos');

insert into public.pos_prep_logs (srn, model, serial_number, sim_card_no, account, prep_status, prepped_by) values
  ('2026INS0018216', 'Pax A920 Pro', 'PX-90182811', '89630291028371', 'SBIS, PNB', 'packed', 'Tech Specialist Carl'),
  ('2026INS0018488', 'Ingenico Move/5000', 'ING-7718290', '89630291028399', 'PNB', 'packed', 'Tech Specialist Carl');

insert into public.support_tickets (ticket_no, srn, merchant_name, issue_category, status, handled_by) values
  ('SUP-2026-0041', '2026INS0018216', 'PRESNET', 'SIM Card Signal Loss', 'resolved', 'Helpdesk Support - Ana'),
  ('SUP-2026-0042', '2026REP0019001', 'SM HYPERMARKET BATANGAS', 'Paper Roll Jam', 'open', 'Helpdesk Support - Mark')
on conflict (ticket_no) do nothing;

-- ---------- Sanity check ----------
select * from pg_publication_tables where pubname = 'supabase_realtime';
