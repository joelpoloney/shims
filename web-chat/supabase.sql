-- Web chat: the tables one chat server needs. Run this once in your Supabase
-- project's SQL editor.

create table public.rooms (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  place text check (place is null or char_length(place) <= 500),
  invite_code text not null unique check (char_length(invite_code) between 6 and 32),
  created_by text not null check (char_length(created_by) between 1 and 40),
  created_at timestamptz not null default now()
);

create table public.messages (
  id bigint generated always as identity primary key,
  room_id uuid not null references public.rooms(id) on delete cascade,
  author text not null check (char_length(author) between 1 and 40),
  body text check (body is null or char_length(body) <= 4000),
  link_url text check (link_url is null or (char_length(link_url) <= 2000 and link_url ~* '^https?://')),
  link_title text check (link_title is null or char_length(link_title) <= 300),
  created_at timestamptz not null default now(),
  check (body is not null or link_url is not null)
);

create index messages_room_id_id_idx on public.messages (room_id, id);

alter table public.rooms enable row level security;
alter table public.messages enable row level security;

-- One project is one group of friends: whoever holds its key can read and
-- post. Nobody can edit or delete through the key.
create policy "community reads rooms" on public.rooms for select to anon, authenticated using (true);
create policy "community creates rooms" on public.rooms for insert to anon, authenticated with check (true);
create policy "community reads messages" on public.messages for select to anon, authenticated using (true);
create policy "community posts messages" on public.messages for insert to anon, authenticated with check (true);

-- New messages show up within about a second instead of every few seconds.
alter publication supabase_realtime add table public.messages, public.rooms;
