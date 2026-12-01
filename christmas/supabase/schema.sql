-- Niko's Christmas list: tables, rules and photo storage.
-- Guests sign in anonymously (no account) the first time they claim or comment.
-- Only the email in owner_emails can change items; only the person who made a claim or comment can change it.

create table if not exists public.items (
  id text primary key check (id ~ '^[a-z0-9-]{1,60}$'),
  title text not null check (char_length(title) between 1 and 120),
  note text not null default '' check (char_length(note) <= 600),
  pitch text not null default '' check (char_length(pitch) <= 600),
  section text not null default 'fun' check (section in ('big','favs','clothes','everyday','travel','fun','bills')),
  sort double precision not null default 0,
  status text not null default 'active' check (status in ('active','suggested','dismissed')),
  kind text not null default 'gift' check (kind in ('gift','fund')),
  goal numeric check (goal is null or goal > 0),
  pick text,
  options jsonb not null default '[]'::jsonb,
  specs jsonb not null default '[]'::jsonb,
  photos jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.claims (
  id uuid primary key default gen_random_uuid(),
  item text not null references public.items(id) on delete cascade,
  by uuid not null default auth.uid(),
  name text not null check (char_length(name) between 1 and 40),
  amount numeric check (amount is null or (amount > 0 and amount < 100000)),
  created_at timestamptz not null default now(),
  unique (item, by)
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  item text not null references public.items(id) on delete cascade,
  by uuid not null default auth.uid(),
  name text not null check (char_length(name) between 1 and 40),
  body text not null check (char_length(body) between 1 and 400),
  created_at timestamptz not null default now()
);

create table if not exists public.owner_emails (email text primary key);
alter table public.owner_emails enable row level security; -- no policies: not readable through the API

create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false
     and exists (select 1 from public.owner_emails o where lower(o.email) = lower(auth.jwt() ->> 'email'));
$$;
revoke all on function public.is_owner() from public;
grant execute on function public.is_owner() to anon, authenticated;

create or replace function public.touch() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists items_touch on public.items;
create trigger items_touch before update on public.items for each row execute function public.touch();

alter table public.items enable row level security;
alter table public.claims enable row level security;
alter table public.comments enable row level security;

grant select on public.items, public.claims, public.comments to anon, authenticated;
grant insert, update, delete on public.items, public.claims, public.comments to authenticated;

drop policy if exists "items readable" on public.items;
drop policy if exists "owner adds items" on public.items;
drop policy if exists "owner edits items" on public.items;
drop policy if exists "owner removes items" on public.items;
create policy "items readable" on public.items for select to anon, authenticated using (status = 'active' or public.is_owner());
create policy "owner adds items" on public.items for insert to authenticated with check (public.is_owner());
create policy "owner edits items" on public.items for update to authenticated using (public.is_owner()) with check (public.is_owner());
create policy "owner removes items" on public.items for delete to authenticated using (public.is_owner());

drop policy if exists "claims readable" on public.claims;
drop policy if exists "add own claim" on public.claims;
drop policy if exists "edit own claim" on public.claims;
drop policy if exists "remove own claim" on public.claims;
create policy "claims readable" on public.claims for select to anon, authenticated using (true);
create policy "add own claim" on public.claims for insert to authenticated with check (by = auth.uid());
create policy "edit own claim" on public.claims for update to authenticated using (by = auth.uid()) with check (by = auth.uid());
create policy "remove own claim" on public.claims for delete to authenticated using (by = auth.uid() or public.is_owner());

drop policy if exists "comments readable" on public.comments;
drop policy if exists "add own comment" on public.comments;
drop policy if exists "remove own comment" on public.comments;
create policy "comments readable" on public.comments for select to anon, authenticated using (true);
create policy "add own comment" on public.comments for insert to authenticated with check (by = auth.uid());
create policy "remove own comment" on public.comments for delete to authenticated using (by = auth.uid() or public.is_owner());

-- live updates
do $$ begin
  begin alter publication supabase_realtime add table public.items; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.claims; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.comments; exception when duplicate_object then null; end;
end $$;

-- photos Niko uploads from the page
insert into storage.buckets (id, name, public) values ('photos', 'photos', true) on conflict (id) do nothing;
drop policy if exists "owner uploads photos" on storage.objects;
drop policy if exists "owner changes photos" on storage.objects;
drop policy if exists "owner removes photos" on storage.objects;
create policy "owner uploads photos" on storage.objects for insert to authenticated with check (bucket_id = 'photos' and public.is_owner());
create policy "owner changes photos" on storage.objects for update to authenticated using (bucket_id = 'photos' and public.is_owner());
create policy "owner removes photos" on storage.objects for delete to authenticated using (bucket_id = 'photos' and public.is_owner());
