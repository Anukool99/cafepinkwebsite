-- Café Pink — Supabase schema
-- Run this in the Supabase SQL editor, or `supabase db push` if you keep
-- migrations in a repo. All server access uses the service role key; RLS is
-- enabled so the public anon key can only read published content.

create extension if not exists pgcrypto;

-- ─── Settings ───────────────────────────────────────────────────────────────
create table if not exists public.cafe_settings (
  id integer primary key default 1 check (id = 1),
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- ─── Menu ───────────────────────────────────────────────────────────────────
create table if not exists public.menu_categories (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  slug text not null unique,
  description text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.menu_items (
  id text primary key default gen_random_uuid()::text,
  category_id text not null references public.menu_categories(id) on delete cascade,
  name text not null,
  description text not null default '',
  price integer not null check (price >= 0),
  image_url text not null default '',
  is_vegetarian boolean not null default true,
  is_featured boolean not null default false,
  is_available boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists menu_items_category_idx
  on public.menu_items (category_id, sort_order);

-- ─── Reservations ───────────────────────────────────────────────────────────
do $$
begin
  create type public.reservation_status as enum (
    'pending', 'confirmed', 'seated', 'completed', 'cancelled', 'no_show'
  );
exception
  when duplicate_object then null;
end $$;

create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  guest_name text not null,
  phone text not null,
  email text,
  party_size integer not null check (party_size between 1 and 30),
  reservation_date date not null,
  reservation_time text not null,
  occasion text,
  special_requests text,
  status public.reservation_status not null default 'pending',
  source text not null default 'website',
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists reservations_date_time_idx
  on public.reservations (reservation_date, reservation_time);

create index if not exists reservations_status_idx
  on public.reservations (status);

create index if not exists reservations_phone_idx
  on public.reservations (phone);

-- ─── Capacity enforcement ───────────────────────────────────────────────────
-- Two guests can tap "reserve" at the same moment. The advisory lock below
-- serialises writes to a seating, and the trigger rejects anything that would
-- exceed the configured covers/tables. The app also pre-checks availability.
create or replace function public.enforce_reservation_capacity()
returns trigger
language plpgsql
as $$
declare
  max_covers integer;
  max_bookings integer;
  occupied_covers integer;
  occupied_bookings integer;
begin
  if new.status not in ('pending', 'confirmed', 'seated') then
    return new;
  end if;

  select
    (data->'reservation'->>'maxCoversPerSlot')::integer,
    (data->'reservation'->>'maxBookingsPerSlot')::integer
  into max_covers, max_bookings
  from public.cafe_settings
  where id = 1;

  if max_covers is null or max_bookings is null then
    return new;
  end if;

  perform pg_advisory_xact_lock(
    hashtext(new.reservation_date::text || ' ' || new.reservation_time)
  );

  select
    coalesce(sum(party_size), 0),
    count(*)
  into occupied_covers, occupied_bookings
  from public.reservations
  where reservation_date = new.reservation_date
    and reservation_time = new.reservation_time
    and status in ('pending', 'confirmed', 'seated')
    and (tg_op = 'INSERT' or id <> new.id);

  if occupied_covers + new.party_size > max_covers
     or occupied_bookings + 1 > max_bookings then
    raise exception 'SLOT_FULL' using errcode = 'P0001';
  end if;

  return new;
end;
$$;

drop trigger if exists reservations_capacity on public.reservations;
create trigger reservations_capacity
  before insert or update of reservation_date, reservation_time, party_size, status
  on public.reservations
  for each row execute function public.enforce_reservation_capacity();

-- ─── Notification log ───────────────────────────────────────────────────────
create table if not exists public.reservation_notifications (
  id uuid primary key default gen_random_uuid(),
  reservation_id uuid not null references public.reservations(id) on delete cascade,
  channel text not null default 'whatsapp',
  template text not null,
  recipient text not null,
  status text not null check (status in ('sent', 'failed', 'skipped')),
  error text,
  created_at timestamptz not null default now()
);

create index if not exists notifications_reservation_idx
  on public.reservation_notifications (reservation_id, created_at desc);

-- ─── updated_at trigger ─────────────────────────────────────────────────────
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists menu_categories_touch on public.menu_categories;
create trigger menu_categories_touch
  before update on public.menu_categories
  for each row execute function public.touch_updated_at();

drop trigger if exists menu_items_touch on public.menu_items;
create trigger menu_items_touch
  before update on public.menu_items
  for each row execute function public.touch_updated_at();

drop trigger if exists reservations_touch on public.reservations;
create trigger reservations_touch
  before update on public.reservations
  for each row execute function public.touch_updated_at();

-- ─── Row Level Security ─────────────────────────────────────────────────────
alter table public.cafe_settings enable row level security;
alter table public.menu_categories enable row level security;
alter table public.menu_items enable row level security;
alter table public.reservations enable row level security;
alter table public.reservation_notifications enable row level security;

-- Published content may be read with the anon key. Writes happen only through
-- server routes using the service role, which bypasses RLS.
drop policy if exists "published settings are public" on public.cafe_settings;
create policy "published settings are public"
  on public.cafe_settings for select
  using (true);

drop policy if exists "active categories are public" on public.menu_categories;
create policy "active categories are public"
  on public.menu_categories for select
  using (is_active = true);

drop policy if exists "available items are public" on public.menu_items;
create policy "available items are public"
  on public.menu_items for select
  using (
    is_available = true
    and exists (
      select 1 from public.menu_categories
      where menu_categories.id = menu_items.category_id
        and menu_categories.is_active = true
    )
  );

-- No anon policies for reservations or notifications: they contain personal
-- data and are only reachable through authenticated server routes.

-- ─── Storage (menu photos) ──────────────────────────────────────────────────
insert into storage.buckets (id, name, public)
values ('menu-images', 'menu-images', true)
on conflict (id) do nothing;

drop policy if exists "menu images are publicly readable" on storage.objects;
create policy "menu images are publicly readable"
  on storage.objects for select
  using (bucket_id = 'menu-images');
