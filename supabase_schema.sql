-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Enum types
create type user_role as enum ('buyer', 'farmer');
create type offer_status as enum ('pending', 'accepted', 'rejected', 'counter');
create type visibility_option as enum ('native', 'global');

-- Public users profile linked to auth.users
create table public.users (
  id uuid references auth.users on delete cascade not null primary key,
  name text not null,
  role user_role not null,
  address text,
  location text,
  pincode text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Shops table
create table public.shops (
  id uuid default uuid_generate_v4() primary key,
  farmer_id uuid references public.users(id) on delete cascade not null,
  name text not null,
  description text,
  market_location text not null,
  visibility visibility_option default 'native',
  is_open boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Products table
create table public.products (
  id uuid default uuid_generate_v4() primary key,
  shop_id uuid references public.shops(id) on delete cascade not null,
  name text not null,
  description text,
  image_url text,
  price numeric not null,
  min_price numeric not null,
  quantity integer not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Offers table for negotiations
create table public.offers (
  id uuid default uuid_generate_v4() primary key,
  product_id uuid references public.products(id) on delete cascade not null,
  buyer_id uuid references public.users(id) on delete cascade not null,
  shop_id uuid references public.shops(id) on delete cascade not null,
  offer_price numeric not null,
  status offer_status default 'pending',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Orders table
create table public.orders (
  id uuid default uuid_generate_v4() primary key,
  product_id uuid references public.products(id) on delete cascade not null,
  buyer_id uuid references public.users(id) on delete cascade not null,
  shop_id uuid references public.shops(id) on delete cascade not null,
  final_price numeric not null,
  quantity integer not null,
  payment_method text not null,
  status text default 'completed',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Reviews table
create table public.reviews (
  id uuid default uuid_generate_v4() primary key,
  shop_id uuid references public.shops(id) on delete cascade not null,
  buyer_id uuid references public.users(id) on delete cascade not null,
  rating integer check (rating >= 1 and rating <= 5),
  comment text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Setup Row Level Security (RLS) policies (Optional/Recommended for production)
alter table public.users enable row level security;
alter table public.shops enable row level security;
alter table public.products enable row level security;
alter table public.offers enable row level security;
alter table public.orders enable row level security;
alter table public.reviews enable row level security;

-- Very permissive policies for Hackathon speed (can be restricted later)
create policy "Allow public read access to users" on public.users for select using (true);
create policy "Allow update to own profile" on public.users for update using (auth.uid() = id);
create policy "Allow insert on users" on public.users for insert with check (auth.uid() = id);

create policy "Allow public read access to shops" on public.shops for select using (true);
create policy "Allow insert to farmers" on public.shops for insert with check (auth.uid() = farmer_id);
create policy "Allow update to shop owner" on public.shops for update using (auth.uid() = farmer_id);

create policy "Allow public read access to products" on public.products for select using (true);
create policy "Allow insert/update/delete to shop owner" on public.products for all using (
  auth.uid() in (select farmer_id from public.shops where id = shop_id)
);

create policy "Allow read on offers to involved parties" on public.offers for select using (
  auth.uid() = buyer_id or auth.uid() in (select farmer_id from public.shops where id = shop_id)
);
create policy "Allow insert to buyers" on public.offers for insert with check (auth.uid() = buyer_id);
create policy "Allow update to involved parties" on public.offers for update using (
  auth.uid() = buyer_id or auth.uid() in (select farmer_id from public.shops where id = shop_id)
);

-- Enable Realtime for Negotiation and Shops
alter publication supabase_realtime add table offers;
alter publication supabase_realtime add table shops;
