-- SweetShield DB Schema

-- 1. users
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  is_anonymous boolean default true,
  age int not null,
  height_cm float not null,
  weight_kg float not null,
  gender text,
  bmi float,
  total_xp int default 0,
  created_at timestamp with time zone default now()
);

-- 2. daily_state
create table if not exists daily_state (
  id bigserial primary key,
  user_id uuid references users(id) on delete cascade,
  date date not null,
  step_count int default 0,
  sleep_hours float default 0,
  sugar_events int default 0,
  xp_earned int default 0,
  unique(user_id, date)
);

-- 3. sugar_events
create table if not exists sugar_events (
  id bigserial primary key,
  user_id uuid references users(id) on delete cascade,
  timestamp timestamp with time zone default now(),
  sugar_type text,
  intensity text,
  estimated_grams float
);

-- 4. streaks
create table if not exists streaks (
  user_id uuid primary key references users(id) on delete cascade,
  current_streak int default 0,
  last_active_date date
);

-- 5. actions
create table if not exists actions (
  id bigserial primary key,
  user_id uuid references users(id) on delete cascade,
  sugar_event_id bigint references sugar_events(id),
  action_type text,
  label text,
  completed boolean default false,
  created_at timestamp with time zone default now(),
  completed_at timestamp with time zone
);
