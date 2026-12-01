-- Run this SQL once inside your Supabase SQL Editor for veloxa.vercel.app

create table if not exists public.orders (
  id text primary key,
  created_at timestamptz not null default now(),
  status text not null default 'Order Received',
  balance_paid boolean not null default false,
  payload jsonb not null
);

create table if not exists public.shop_settings (
  id text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.orders enable row level security;
alter table public.shop_settings enable row level security;

create policy "Allow public read/write orders for Velnoxa storefront"
  on public.orders for all
  using (true)
  with check (true);

create policy "Allow public read/write shop settings for Velnoxa"
  on public.shop_settings for all
  using (true)
  with check (true);
