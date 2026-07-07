-- BrassBook — schemat bazy (Supabase / Postgres)
-- Uruchom w Supabase SQL Editor lub przez psql.

create type weapon_category as enum ('pistol', 'rifle', 'shotgun', 'other');

create table weapons (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  category weapon_category not null default 'other',
  caliber text not null,
  purchase_date date,
  purchase_price numeric(10, 2),
  sale_date date,
  sale_price numeric(10, 2),
  notes text,
  created_at timestamptz not null default now()
);

create table range_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  weapon_id uuid not null references weapons (id) on delete cascade,
  session_date date not null default current_date,
  rounds_fired integer not null check (rounds_fired > 0),
  price_per_round numeric(6, 2) check (price_per_round >= 0),
  location text,
  notes text,
  created_at timestamptz not null default now()
);

create table maintenance_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  weapon_id uuid not null references weapons (id) on delete cascade,
  log_date date not null default current_date,
  kind text not null default 'cleaning' check (kind in ('cleaning', 'service', 'repair')),
  notes text,
  created_at timestamptz not null default now()
);

create index range_sessions_weapon_id_idx on range_sessions (weapon_id);
create index range_sessions_user_date_idx on range_sessions (user_id, session_date);
create index maintenance_logs_weapon_id_idx on maintenance_logs (weapon_id);

-- RLS: każdy user widzi i modyfikuje wyłącznie swoje wiersze.
alter table weapons enable row level security;
alter table range_sessions enable row level security;
alter table maintenance_logs enable row level security;

create policy "own rows" on weapons
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "own rows" on range_sessions
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "own rows" on maintenance_logs
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
