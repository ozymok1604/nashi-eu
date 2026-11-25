-- Catalog storage for nashi-eu.
-- Run once in the Supabase dashboard: SQL Editor → New query → paste → Run.
--
-- New cards arrive with status = 'pending' and stay off the site.
-- To publish one: Table Editor → providers → set status to 'published'.
-- To take one down: set status to 'hidden'.

create table if not exists public.providers (
  id text primary key,
  name text not null,
  category_id text not null,
  locations text[] not null,
  description text not null,
  about text,
  photos jsonb not null default '[]'::jsonb,
  services text[] not null default '{}',
  price_from text,
  rating numeric(2, 1),
  reviews_count integer,
  languages text[] not null default '{}',
  contacts jsonb not null default '{}'::jsonb,
  added_at date not null default current_date,
  status text not null default 'pending' check (status in ('pending', 'published', 'hidden')),
  created_at timestamptz not null default now()
);

alter table public.providers enable row level security;

drop policy if exists "public reads published providers" on public.providers;
create policy "public reads published providers"
  on public.providers
  for select
  to anon, authenticated
  using (status = 'published');

grant select on public.providers to anon, authenticated;

create index if not exists providers_published_added_at_idx
  on public.providers (added_at desc)
  where status = 'published';

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'provider-photos',
  'provider-photos',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "public reads provider photos" on storage.objects;
create policy "public reads provider photos"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'provider-photos');
