create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  phone text,
  country text,
  role text not null default 'customer' check (role in ('customer','admin')),
  updated_at timestamptz not null default now()
);

alter table public.profiles
  add column if not exists role text not null default 'customer';

alter table public.profiles
  drop constraint if exists profiles_role_check;
alter table public.profiles
  add constraint profiles_role_check check (role in ('customer','admin'));

alter table public.profiles enable row level security;

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile" on public.profiles for select using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  stay_id text not null,
  stay_name text not null,
  check_in date not null,
  check_out date not null,
  guests integer not null check (guests between 1 and 20),
  nightly_price numeric(12,2) not null,
  total_price numeric(12,2) not null,
  status text not null default 'pending' check (status in ('pending','confirmed','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint valid_booking_dates check (check_out > check_in)
);

alter table public.bookings enable row level security;

drop policy if exists "Users can read own bookings" on public.bookings;
create policy "Users can read own bookings" on public.bookings for select using (auth.uid() = user_id);

drop policy if exists "Users can create own bookings" on public.bookings;
create policy "Users can create own bookings" on public.bookings for insert with check (auth.uid() = user_id);

drop policy if exists "Users can cancel own bookings" on public.bookings;
create policy "Users can cancel own bookings" on public.bookings for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Admin access: run migration once, then grant a user admin by updating public.profiles.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

drop policy if exists "Admins can read all profiles" on public.profiles;
create policy "Admins can read all profiles" on public.profiles for select using (public.is_admin());

drop policy if exists "Admins can update profiles" on public.profiles;
create policy "Admins can update profiles" on public.profiles for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins can read all bookings" on public.bookings;
create policy "Admins can read all bookings" on public.bookings for select using (public.is_admin());

drop policy if exists "Admins can manage bookings" on public.bookings;
create policy "Admins can manage bookings" on public.bookings for update using (public.is_admin()) with check (public.is_admin());

-- Publicly listed stays
create table if not exists public.stays (
  id text primary key,
  name text not null,
  place text not null,
  province text not null,
  price numeric(12,2) not null check (price >= 0),
  type text not null check (type in ('Lodge','Camp','Guesthouse')),
  guests integer not null check (guests between 1 and 20),
  image_url text,
  tags jsonb not null default '[]'::jsonb,
  description text not null default '',
  featured boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.stays enable row level security;

drop policy if exists "Anyone can read active stays" on public.stays;
create policy "Anyone can read active stays" on public.stays
  for select using (active = true);

drop policy if exists "Admins can read all stays" on public.stays;
create policy "Admins can read all stays" on public.stays
  for select using (public.is_admin());

drop policy if exists "Admins can insert stays" on public.stays;
create policy "Admins can insert stays" on public.stays
  for insert with check (public.is_admin());

drop policy if exists "Admins can update stays" on public.stays;
create policy "Admins can update stays" on public.stays
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins can delete stays" on public.stays;
create policy "Admins can delete stays" on public.stays
  for delete using (public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'stay-images',
  'stay-images',
  true,
  5242880,
  array['image/jpeg','image/png','image/webp','image/gif']::text[]
)
on conflict (id) do update
set public = true,
    file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg','image/png','image/webp','image/gif']::text[];

drop policy if exists "Public can view stay images" on storage.objects;
create policy "Public can view stay images" on storage.objects
  for select using (bucket_id = 'stay-images');

drop policy if exists "Admins can upload stay images" on storage.objects;
create policy "Admins can upload stay images" on storage.objects
  for insert with check (bucket_id = 'stay-images' and public.is_admin());

drop policy if exists "Admins can update stay images" on storage.objects;
create policy "Admins can update stay images" on storage.objects
  for update using (bucket_id = 'stay-images' and public.is_admin())
  with check (bucket_id = 'stay-images' and public.is_admin());

drop policy if exists "Admins can delete stay images" on storage.objects;
create policy "Admins can delete stay images" on storage.objects
  for delete using (bucket_id = 'stay-images' and public.is_admin());

insert into public.stays (id,name,place,province,price,type,guests,image_url,tags,description,featured,active)
values
  ('misuku','Misuku Lodge','Kabwe','Central Province',600,'Lodge',4,'/images/pool.jpg','["pool","budget","weekend"]','A relaxed lodge with a bright outdoor pool and easy access to Kabwe.',false,true),
  ('golden','Golden Sonnet','Kabwe','Central Province',1500,'Guesthouse',2,'/images/lodge.jpg','["romantic","pool","budget"]','A cosy retreat for two with air conditioning, a pool and free Wi-Fi.',false,true),
  ('luangwa','Luangwa Valley Retreat','South Luangwa (Mfuwe)','Eastern Province',5300,'Lodge',4,'/images/luangwa.jpg','["romantic","wildlife","safari","weekend"]','A boutique retreat with intimate bush dinners and night safaris near South Luangwa.',true,true),
  ('zambezi','Zambezi Sun Lodge','Livingstone','Southern Province',8600,'Lodge',6,'/images/sun.jpg','["romantic","river","falls","weekend"]','A riverside escape known for sunset views and its proximity to Victoria Falls.',true,true),
  ('kafue','Kafue Wilderness Camp','Kafue National Park','Central Province',6100,'Camp',4,'/images/kafue.jpg','["camping","wildlife","safari"]','An intimate thatched camp in the heart of the wilderness, with private decks and wildlife nearby.',true,true),
  ('lower','Lower Zambezi Tented Camp','Kafue Flats','Lusaka Province',9900,'Camp',4,'/images/river.jpg','["camping","river","wildlife","safari"]','A peaceful riverfront camp tucked into the trees, with a fire deck and canoe safari experiences.',true,true),
  ('river','Riverbank Bush Camp','Lower Zambezi','Eastern Province',4200,'Camp',6,'/images/river.jpg','["camping","river","wildlife"]','A simple bush camp for exploring the river and surrounding forests.',false,true),
  ('garden','Kabwe Garden Suites','Kabwe','Central Province',2200,'Guesthouse',4,'/images/pool.jpg','["pool","weekend","budget"]','A comfortable garden stay with a pool, ideal for a quiet weekend away.',false,true)
on conflict (id) do update
set name = excluded.name,
    place = excluded.place,
    province = excluded.province,
    price = excluded.price,
    type = excluded.type,
    guests = excluded.guests,
    tags = excluded.tags,
    description = excluded.description,
    featured = excluded.featured,
    active = excluded.active,
    updated_at = now();
