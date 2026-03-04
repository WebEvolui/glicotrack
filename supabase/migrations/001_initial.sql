-- GlicoTrack — initial schema
-- Run this in the Supabase SQL editor or via Supabase CLI migrations

-- ─── PROFILES ───────────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  name          text not null default '',
  diabetes_type text check (diabetes_type in ('DM1', 'DM2', 'pre')),
  dob           date,
  created_at    timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- ─── GLUCOSE READINGS ───────────────────────────────────────────────────────
create table if not exists public.glucose_readings (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  value_mgdl  integer not null check (value_mgdl > 0 and value_mgdl < 2000),
  moment      text not null check (moment in (
                'fasting', 'pre_meal', 'post_meal_1h',
                'post_meal_2h', 'bedtime', 'random'
              )),
  measured_at timestamptz not null default now(),
  notes       text,
  created_at  timestamptz not null default now()
);

alter table public.glucose_readings enable row level security;

create policy "Users can view own readings"
  on public.glucose_readings for select
  using (auth.uid() = user_id);

create policy "Users can insert own readings"
  on public.glucose_readings for insert
  with check (auth.uid() = user_id);

create policy "Users can update own readings"
  on public.glucose_readings for update
  using (auth.uid() = user_id);

create policy "Users can delete own readings"
  on public.glucose_readings for delete
  using (auth.uid() = user_id);

create index if not exists glucose_readings_user_measured
  on public.glucose_readings (user_id, measured_at desc);

-- ─── USER SETTINGS ──────────────────────────────────────────────────────────
create table if not exists public.user_settings (
  user_id             uuid primary key references auth.users (id) on delete cascade,
  hypo_threshold      integer not null default 70,
  hyper_threshold     integer not null default 180,
  fasting_target_min  integer not null default 70,
  fasting_target_max  integer not null default 99,
  reminder_times      text[]  not null default '{}',
  updated_at          timestamptz not null default now()
);

alter table public.user_settings enable row level security;

create policy "Users can view own settings"
  on public.user_settings for select
  using (auth.uid() = user_id);

create policy "Users can insert own settings"
  on public.user_settings for insert
  with check (auth.uid() = user_id);

create policy "Users can update own settings"
  on public.user_settings for update
  using (auth.uid() = user_id);

-- ─── TRIGGER: auto-create profile on sign-up ────────────────────────────────
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', ''));

  insert into public.user_settings (user_id)
  values (new.id);

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
