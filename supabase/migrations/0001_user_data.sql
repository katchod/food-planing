-- Słoikowy Plan: one row of app data per user (settings, sources, ratings, plan…).
-- Recipes are built into the app, so only per-user state lives here.

create table if not exists public.user_data (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_data enable row level security;

-- Each user can only see and change their own row.
create policy "user_data: read own"   on public.user_data for select using (auth.uid() = user_id);
create policy "user_data: insert own" on public.user_data for insert with check (auth.uid() = user_id);
create policy "user_data: update own" on public.user_data for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "user_data: delete own" on public.user_data for delete using (auth.uid() = user_id);

-- Newer Supabase projects don't auto-grant table access to API roles.
grant select, insert, update, delete on public.user_data to authenticated;
