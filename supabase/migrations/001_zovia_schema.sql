-- Zovia Global Marketplace Platform — Supabase PostgreSQL Schema
-- Run in Supabase SQL Editor or via `supabase db push`

create extension if not exists "pgcrypto";

-- 1. Users & Addresses
create table if not exists public.zovia_users (
  id text primary key,
  name text not null,
  email text not null unique,
  phone text not null unique,
  password_hash text not null,
  two_factor_enabled boolean not null default false,
  two_factor_secret text not null default 'ZOVIA-9K4M-2PL8-XQ71',
  recovery_codes jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.zovia_addresses (
  id text primary key,
  user_id text not null references public.zovia_users(id) on delete cascade,
  label text not null,
  street text not null,
  city text not null,
  postal_code text not null,
  country text not null,
  phone text not null,
  is_default boolean not null default false
);

create table if not exists public.zovia_otp_challenges (
  id text primary key,
  identifier text not null,
  code text not null,
  purpose text not null check (purpose in ('register', 'login-2fa', 'reset-password')),
  expires_at bigint not null,
  verified boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2. Catalog Products
create table if not exists public.zovia_products (
  id text primary key,
  title text not null,
  maker text not null,
  location text not null,
  price_inr integer not null check (price_inr > 0),
  original_price_inr integer,
  discount_label text,
  description text,
  rating numeric(2,1) not null default 5.0,
  reviews integer not null default 0,
  tag jsonb,
  image text not null,
  image_alt text not null,
  gallery jsonb,
  colors jsonb,
  editions jsonb,
  seller_positive text,
  customer_reviews jsonb,
  category text,
  region text,
  created_at timestamptz not null default now()
);

create index if not exists idx_zovia_products_category on public.zovia_products(category);
create index if not exists idx_zovia_products_region on public.zovia_products(region);
create index if not exists idx_zovia_products_price on public.zovia_products(price_inr);

-- 3. Cart & Wishlist
create table if not exists public.zovia_carts (
  user_id text primary key references public.zovia_users(id) on delete cascade,
  coupon_code text,
  updated_at timestamptz not null default now()
);

create table if not exists public.zovia_cart_items (
  id text primary key,
  user_id text not null references public.zovia_users(id) on delete cascade,
  product_id text not null references public.zovia_products(id) on delete cascade,
  variant text not null default 'Standard Edition',
  qty integer not null check (qty > 0 and qty <= 20)
);

create table if not exists public.zovia_wishlists (
  user_id text not null references public.zovia_users(id) on delete cascade,
  product_id text not null references public.zovia_products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

-- 4. Orders & Returns
create table if not exists public.zovia_orders (
  id text primary key,
  user_id text not null references public.zovia_users(id) on delete cascade,
  address jsonb not null,
  shipping_method text not null check (shipping_method in ('express', 'priority')),
  currency text not null check (currency in ('INR', 'USD', 'GBP')),
  coupon_code text,
  subtotal_inr integer not null,
  discount_inr integer not null default 0,
  gst_inr integer not null default 0,
  shipping_inr integer not null default 0,
  total_inr integer not null,
  status text not null check (status in ('pending_payment', 'confirmed', 'packed', 'in_transit', 'delivered', 'payment_failed')),
  payment_method text,
  razorpay_order_id text not null,
  razorpay_payment_id text,
  awb text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.zovia_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references public.zovia_orders(id) on delete cascade,
  product_id text not null,
  title text not null,
  maker text not null,
  variant text not null,
  unit_price_inr integer not null,
  qty integer not null,
  image text not null
);

create table if not exists public.zovia_returns (
  id text primary key,
  order_id text not null references public.zovia_orders(id) on delete cascade,
  user_id text not null references public.zovia_users(id) on delete cascade,
  product_id text not null,
  product_title text not null,
  reason text not null,
  description text not null,
  refund_method text not null check (refund_method in ('upi', 'credit')),
  refund_amount_inr integer not null,
  status text not null check (status in ('approved', 'pickup_scheduled', 'refunded')),
  pickup_window text not null,
  created_at timestamptz not null default now()
);

-- 5. Seller Central & Support
create table if not exists public.zovia_sellers (
  id text primary key,
  name text not null,
  hub text not null,
  plan_id text not null check (plan_id in ('starter', 'pro', 'enterprise')),
  commission_rate numeric(4,3) not null,
  monthly_fee_inr integer not null,
  next_billing_date text not null,
  revenue_30d_inr integer not null,
  orders_fulfilled integer not null,
  repeat_customers integer not null,
  rating numeric(2,1) not null
);

create table if not exists public.zovia_support_tickets (
  id text primary key,
  name text not null,
  email text not null,
  message text not null,
  status text not null default 'open' check (status in ('open', 'resolved')),
  created_at timestamptz not null default now()
);

-- Enable Row Level Security (server uses SUPABASE_SERVICE_ROLE_KEY)
alter table public.zovia_users enable row level security;
alter table public.zovia_addresses enable row level security;
alter table public.zovia_otp_challenges enable row level security;
alter table public.zovia_products enable row level security;
alter table public.zovia_carts enable row level security;
alter table public.zovia_cart_items enable row level security;
alter table public.zovia_wishlists enable row level security;
alter table public.zovia_orders enable row level security;
alter table public.zovia_order_items enable row level security;
alter table public.zovia_returns enable row level security;
alter table public.zovia_sellers enable row level security;
alter table public.zovia_support_tickets enable row level security;

-- Public read access for catalog products
create policy "Public read products"
  on public.zovia_products for select
  using (true);

-- Grant privileges for Supabase API roles
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant select on public.zovia_products to anon, authenticated;
