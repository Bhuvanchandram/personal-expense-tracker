-- Run this SQL in the SQL Editor of EACH user's own Supabase project.
-- This table stores one encrypted-in-transit JSON backup per authenticated user.
create table if not exists public.expense_tracker_backups (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.expense_tracker_backups enable row level security;

drop policy if exists "Users can read their own expense backup" on public.expense_tracker_backups;
create policy "Users can read their own expense backup"
  on public.expense_tracker_backups for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can create their own expense backup" on public.expense_tracker_backups;
create policy "Users can create their own expense backup"
  on public.expense_tracker_backups for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own expense backup" on public.expense_tracker_backups;
create policy "Users can update their own expense backup"
  on public.expense_tracker_backups for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

grant select, insert, update on public.expense_tracker_backups to authenticated;
