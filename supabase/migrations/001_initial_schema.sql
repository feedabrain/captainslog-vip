-- Captain's Log — Initial Schema
-- Run in Supabase SQL Editor

-- Enable UUID extension
create extension if not exists "pgcrypto";

-- ============================================================
-- PROFILES
-- ============================================================
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  created_at timestamptz default now()
);

-- Auto-create profile on user signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- JOURNAL ENTRIES
-- ============================================================
create table if not exists journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  encrypted_title text,
  encrypted_body text not null,
  encrypted_summary text,
  encrypted_tags text,
  encrypted_theme_data text,
  iv text not null,
  salt text not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists journal_entries_user_id_idx on journal_entries(user_id);
create index if not exists journal_entries_created_at_idx on journal_entries(created_at desc);

-- ============================================================
-- AI SESSIONS
-- ============================================================
create table if not exists ai_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  encrypted_input_snapshot text,
  encrypted_output_snapshot text,
  provider text,
  model text,
  created_at timestamptz default now()
);

create index if not exists ai_sessions_user_id_idx on ai_sessions(user_id);

-- ============================================================
-- USER MEMORY
-- ============================================================
create table if not exists user_memory (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  encrypted_memory_blob text not null,
  encrypted_memory_summary text,
  version integer default 1,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists user_memory_user_id_idx on user_memory(user_id);

-- ============================================================
-- UPDATED_AT TRIGGER
-- ============================================================
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger update_journal_entries_updated_at
  before update on journal_entries
  for each row execute procedure update_updated_at_column();

create trigger update_user_memory_updated_at
  before update on user_memory
  for each row execute procedure update_updated_at_column();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

-- Profiles
alter table profiles enable row level security;

create policy "Users can view own profile"
  on profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on profiles for update
  using (auth.uid() = id);

-- Journal Entries
alter table journal_entries enable row level security;

create policy "Users can view own entries"
  on journal_entries for select
  using (auth.uid() = user_id);

create policy "Users can insert own entries"
  on journal_entries for insert
  with check (auth.uid() = user_id);

create policy "Users can update own entries"
  on journal_entries for update
  using (auth.uid() = user_id);

create policy "Users can delete own entries"
  on journal_entries for delete
  using (auth.uid() = user_id);

-- AI Sessions
alter table ai_sessions enable row level security;

create policy "Users can view own ai sessions"
  on ai_sessions for select
  using (auth.uid() = user_id);

create policy "Users can insert own ai sessions"
  on ai_sessions for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own ai sessions"
  on ai_sessions for delete
  using (auth.uid() = user_id);

-- User Memory
alter table user_memory enable row level security;

create policy "Users can view own memory"
  on user_memory for select
  using (auth.uid() = user_id);

create policy "Users can insert own memory"
  on user_memory for insert
  with check (auth.uid() = user_id);

create policy "Users can update own memory"
  on user_memory for update
  using (auth.uid() = user_id);

create policy "Users can delete own memory"
  on user_memory for delete
  using (auth.uid() = user_id);
