-- Im Supabase Dashboard: SQL Editor -> New query -> einfügen -> Run

create table if not exists public.scores (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 20),
  game text not null check (game in ('catcher', 'stacker', 'wisps', 'broom', 'runes', 'duel', 'runner', 'snowball')),
  score integer not null check (score between 0 and 100000),
  created_at timestamptz not null default now()
);

alter table public.scores enable row level security;

-- Jeder darf die Bestenliste lesen und eigene Punkte eintragen,
-- aber nichts ändern oder löschen.
drop policy if exists "scores lesen" on public.scores;
create policy "scores lesen" on public.scores
  for select to anon using (true);

drop policy if exists "scores eintragen" on public.scores;
create policy "scores eintragen" on public.scores
  for insert to anon with check (true);

grant select, insert on public.scores to anon;

-- Nach dem Spieleabend zum Aufräumen (optional):
-- truncate public.scores;
