-- Bystrík – AI cez server: denná spotreba tokenov na jeden účet (obsah otázok sa neukladá)
create table if not exists public.ai_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  tokens integer not null default 0,
  primary key (user_id, day)
);
alter table public.ai_usage enable row level security;
-- používateľ vidí len svoju spotrebu; zapisuje iba Edge Function „ai“ (service role)
drop policy if exists "ai_usage_read_own" on public.ai_usage;
create policy "ai_usage_read_own" on public.ai_usage for select using (auth.uid() = user_id);
-- staré záznamy po 60 dňoch preč (volá sa pri ďalšom spustení, nie je nutné)
delete from public.ai_usage where day < current_date - 60;
