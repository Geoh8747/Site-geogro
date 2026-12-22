-- Execute este arquivo no SQL Editor do seu projeto Supabase.
-- Cada usuário só pode ler e alterar seus próprios dados.
create table if not exists public.user_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  favorites text[] not null default '{}',
  playlists jsonb not null default '[]'::jsonb,
  prefs jsonb not null default '{"theme":"purple","mode":"dark","autoplay":true,"repeat":false,"quality":"auto","resume":true,"effects":true}'::jsonb,
  history text[] not null default '{}',
  progress jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_data enable row level security;
drop policy if exists "Users can read their own NovaPlay data" on public.user_data;
drop policy if exists "Users can insert their own NovaPlay data" on public.user_data;
drop policy if exists "Users can update their own NovaPlay data" on public.user_data;
create policy "Users can read their own NovaPlay data" on public.user_data for select using (auth.uid() = user_id);
create policy "Users can insert their own NovaPlay data" on public.user_data for insert with check (auth.uid() = user_id);
create policy "Users can update their own NovaPlay data" on public.user_data for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
