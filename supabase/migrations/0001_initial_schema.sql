-- Keeraya Database Schema for Supabase (PostgreSQL)
-- Run this in Supabase Dashboard -> SQL Editor, or via: npx supabase db push

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- 1. Profiles (extends auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default 'Keeraya Member',
  first_name text not null default 'Member',
  email text,
  phone text,
  neighborhood text not null default 'Pune',
  avatar_url text,
  verified boolean not null default false,
  rating_avg numeric(2,1) not null default 5.0 check (rating_avg >= 0 and rating_avg <= 5),
  rating_count integer not null default 0 check (rating_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 2. Items (borrowable listings)
-- ---------------------------------------------------------------------------
create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  owner_id uuid references public.profiles(id) on delete cascade,
  owner_display_name text not null default 'Neighbour',
  name text not null,
  description text not null default '',
  category text not null check (
    category in (
      'Cameras',
      'Tools',
      'Cycles',
      'Gaming',
      'Books',
      'Lab Gear',
      'Speakers',
      'Camping Gear'
    )
  ),
  condition text not null default 'Good' check (
    condition in ('Like new', 'Good', 'Fair')
  ),
  image_url text not null,
  alt_text text not null default '',
  price_per_day integer not null check (price_per_day > 0),
  deposit integer not null default 0 check (deposit >= 0),
  distance_meters integer not null default 350 check (distance_meters >= 0),
  location_label text not null default 'Pune',
  rules text not null default '',
  rating numeric(2,1) not null default 5.0 check (rating >= 0 and rating <= 5),
  rating_count integer not null default 0 check (rating_count >= 0),
  is_available boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_items_category on public.items (category);
create index if not exists idx_items_owner on public.items (owner_id);
create index if not exists idx_items_available_created on public.items (is_available, created_at desc);

-- ---------------------------------------------------------------------------
-- 3. Saved Items (wishlist / hearts)
-- ---------------------------------------------------------------------------
create table if not exists public.saved_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  item_id uuid not null references public.items(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, item_id)
);

create index if not exists idx_saved_items_user on public.saved_items (user_id);

-- ---------------------------------------------------------------------------
-- 4. Rental Requests (bookings + handover photos)
-- ---------------------------------------------------------------------------
create table if not exists public.rental_requests (
  id uuid primary key default gen_random_uuid(),
  booking_code text not null unique,
  item_id uuid not null references public.items(id) on delete cascade,
  borrower_id uuid not null references public.profiles(id) on delete cascade,
  owner_id uuid references public.profiles(id) on delete set null,
  start_date date not null,
  end_date date not null,
  days integer not null check (days > 0),
  daily_rate integer not null check (daily_rate > 0),
  deposit_amount integer not null default 0 check (deposit_amount >= 0),
  total_rental_amount integer not null check (total_rental_amount >= 0),
  message text not null default '',
  status text not null default 'pending' check (
    status in (
      'pending',
      'accepted',
      'rejected',
      'cancelled',
      'picked_up',
      'returned',
      'completed'
    )
  ),
  before_photo_url text,
  before_photo_at timestamptz,
  after_photo_url text,
  after_photo_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint rental_dates_valid check (end_date >= start_date)
);

create index if not exists idx_requests_borrower on public.rental_requests (borrower_id, created_at desc);
create index if not exists idx_requests_owner on public.rental_requests (owner_id, created_at desc);
create index if not exists idx_requests_item on public.rental_requests (item_id);

-- ---------------------------------------------------------------------------
-- 5. Reviews (two-way ratings)
-- ---------------------------------------------------------------------------
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  rental_id uuid not null references public.rental_requests(id) on delete cascade,
  item_id uuid not null references public.items(id) on delete cascade,
  reviewer_id uuid not null references public.profiles(id) on delete cascade,
  reviewee_id uuid references public.profiles(id) on delete set null,
  rating integer not null check (rating between 1 and 5),
  comment text not null default '',
  created_at timestamptz not null default now(),
  unique (rental_id, reviewer_id)
);

create index if not exists idx_reviews_item on public.reviews (item_id, created_at desc);
create index if not exists idx_reviews_reviewee on public.reviews (reviewee_id);

-- ---------------------------------------------------------------------------
-- 6. Safety / Problem Reports
-- ---------------------------------------------------------------------------
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.profiles(id) on delete set null,
  item_id uuid references public.items(id) on delete set null,
  email text,
  subject text not null,
  details text not null,
  status text not null default 'open' check (status in ('open', 'reviewing', 'resolved')),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 7. Triggers: updated_at, new user profile, rating recalculation
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_items_updated_at on public.items;
create trigger trg_items_updated_at
  before update on public.items
  for each row execute function public.set_updated_at();

drop trigger if exists trg_rental_requests_updated_at on public.rental_requests;
create trigger trg_rental_requests_updated_at
  before update on public.rental_requests
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  raw_name text;
  derived_first text;
begin
  raw_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'Keeraya Member'
  );
  derived_first := split_part(raw_name, ' ', 1);

  insert into public.profiles (
    id,
    full_name,
    first_name,
    email,
    phone,
    neighborhood,
    avatar_url,
    verified
  )
  values (
    new.id,
    raw_name,
    coalesce(nullif(derived_first, ''), 'Member'),
    new.email,
    nullif(trim(new.raw_user_meta_data ->> 'phone'), ''),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'neighborhood'), ''), 'Pune'),
    new.raw_user_meta_data ->> 'avatar_url',
    (new.email_confirmed_at is not null or new.phone_confirmed_at is not null)
  )
  on conflict (id) do update set
    email = excluded.email,
    verified = excluded.verified or public.profiles.verified,
    updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.recalculate_ratings()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.items
  set
    rating = coalesce((select round(avg(r.rating)::numeric, 1) from public.reviews r where r.item_id = new.item_id), 5.0),
    rating_count = (select count(*)::integer from public.reviews r where r.item_id = new.item_id)
  where id = new.item_id;

  if new.reviewee_id is not null then
    update public.profiles
    set
      rating_avg = coalesce((select round(avg(r.rating)::numeric, 1) from public.reviews r where r.reviewee_id = new.reviewee_id), 5.0),
      rating_count = (select count(*)::integer from public.reviews r where r.reviewee_id = new.reviewee_id)
    where id = new.reviewee_id;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_reviews_recalculate on public.reviews;
create trigger trg_reviews_recalculate
  after insert or update on public.reviews
  for each row execute function public.recalculate_ratings();

-- ---------------------------------------------------------------------------
-- 8. Row Level Security (RLS)
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.items enable row level security;
alter table public.saved_items enable row level security;
alter table public.rental_requests enable row level security;
alter table public.reviews enable row level security;
alter table public.reports enable row level security;

-- Profiles
drop policy if exists "Public can view basic profiles" on public.profiles;
create policy "Public can view basic profiles"
  on public.profiles for select
  using (true);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Items
drop policy if exists "Anyone can view available items" on public.items;
create policy "Anyone can view available items"
  on public.items for select
  using (is_available = true or auth.uid() = owner_id);

drop policy if exists "Authenticated users can create items" on public.items;
create policy "Authenticated users can create items"
  on public.items for insert
  to authenticated
  with check (auth.uid() = owner_id);

drop policy if exists "Owners can update their items" on public.items;
create policy "Owners can update their items"
  on public.items for update
  to authenticated
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

drop policy if exists "Owners can delete their items" on public.items;
create policy "Owners can delete their items"
  on public.items for delete
  to authenticated
  using (auth.uid() = owner_id);

-- Saved items
drop policy if exists "Users can view own saved items" on public.saved_items;
create policy "Users can view own saved items"
  on public.saved_items for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can save items" on public.saved_items;
create policy "Users can save items"
  on public.saved_items for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can unsave items" on public.saved_items;
create policy "Users can unsave items"
  on public.saved_items for delete
  to authenticated
  using (auth.uid() = user_id);

-- Rental requests
drop policy if exists "Participants can view rental requests" on public.rental_requests;
create policy "Participants can view rental requests"
  on public.rental_requests for select
  to authenticated
  using (auth.uid() = borrower_id or auth.uid() = owner_id);

drop policy if exists "Borrowers can create rental requests" on public.rental_requests;
create policy "Borrowers can create rental requests"
  on public.rental_requests for insert
  to authenticated
  with check (auth.uid() = borrower_id);

drop policy if exists "Participants can update rental requests" on public.rental_requests;
create policy "Participants can update rental requests"
  on public.rental_requests for update
  to authenticated
  using (auth.uid() = borrower_id or auth.uid() = owner_id)
  with check (auth.uid() = borrower_id or auth.uid() = owner_id);

-- Reviews
drop policy if exists "Anyone can view reviews" on public.reviews;
create policy "Anyone can view reviews"
  on public.reviews for select
  using (true);

drop policy if exists "Participants can post reviews" on public.reviews;
create policy "Participants can post reviews"
  on public.reviews for insert
  to authenticated
  with check (auth.uid() = reviewer_id);

-- Reports
drop policy if exists "Anyone can submit a report" on public.reports;
create policy "Anyone can submit a report"
  on public.reports for insert
  with check (reporter_id is null or auth.uid() = reporter_id);

drop policy if exists "Reporters can view their reports" on public.reports;
create policy "Reporters can view their reports"
  on public.reports for select
  to authenticated
  using (auth.uid() = reporter_id);

-- ---------------------------------------------------------------------------
-- 9. Storage Buckets & Policies
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('item-images', 'item-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('handover-photos', 'handover-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "Public can read item images" on storage.objects;
create policy "Public can read item images"
  on storage.objects for select
  using (bucket_id in ('item-images', 'handover-photos'));

drop policy if exists "Authenticated users can upload item images" on storage.objects;
create policy "Authenticated users can upload item images"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id in ('item-images', 'handover-photos')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can update own uploaded images" on storage.objects;
create policy "Users can update own uploaded images"
  on storage.objects for update
  to authenticated
  using (
    bucket_id in ('item-images', 'handover-photos')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can delete own uploaded images" on storage.objects;
create policy "Users can delete own uploaded images"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id in ('item-images', 'handover-photos')
    and (storage.foldername(name))[1] = auth.uid()::text
  );
