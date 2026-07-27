-- NovaBoard database schema
-- Run this in the Supabase SQL editor (or via `supabase db push`) on a
-- fresh project before starting the frontend.

-- gen_random_uuid() is provided by pgcrypto, enabled by default on
-- Supabase projects. Declared explicitly here so the schema is portable.
create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Tasks table
-- ---------------------------------------------------------------------

create table if not exists public.tasks (
  id           uuid primary key default gen_random_uuid(),
  title        text not null check (char_length(trim(title)) > 0),
  description  text,
  status       text not null default 'todo'
                 check (status in ('todo', 'in_progress', 'in_review', 'done')),
  priority     text not null default 'normal'
                 check (priority in ('low', 'normal', 'high')),
  due_date     date,
  -- Defaults to the calling user's id so inserts don't need to set it
  -- explicitly, but it is still validated by the RLS insert policy below.
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

comment on table public.tasks is
  'One row per task. Ownership is single-user only: a task belongs to exactly the guest that created it.';

-- Indexes to support the board's common access patterns: per-user fetch,
-- per-column filtering, and due-date sorting/indicators.
create index if not exists tasks_user_id_idx on public.tasks (user_id);
create index if not exists tasks_user_id_status_idx on public.tasks (user_id, status);
create index if not exists tasks_user_id_due_date_idx on public.tasks (user_id, due_date);

-- ---------------------------------------------------------------------
-- updated_at trigger
-- ---------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists tasks_set_updated_at on public.tasks;

create trigger tasks_set_updated_at
  before update on public.tasks
  for each row
  execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------

-- RLS is the sole authorization boundary for this project: the frontend
-- talks to Supabase directly with only the public anon key, so every
-- guarantee about per-user data isolation must be enforced here, not in
-- application code.
alter table public.tasks enable row level security;

-- Each operation gets its own explicit policy (rather than one combined
-- `for all` policy) so the intent of each permission is auditable on its
-- own.

create policy "tasks_select_own"
  on public.tasks
  for select
  using (auth.uid() = user_id);

create policy "tasks_insert_own"
  on public.tasks
  for insert
  with check (auth.uid() = user_id);

create policy "tasks_update_own"
  on public.tasks
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "tasks_delete_own"
  on public.tasks
  for delete
  using (auth.uid() = user_id);

-- No seed data is included: seed rows would need to be owned by a real
-- auth.users row, and inserting one here would either violate the
-- foreign key or require disabling RLS, both of which are undesirable
-- for a schema meant to be applied as-is to a fresh project.
