-- Muhammad Yaseen Shahid — Supabase schema
-- Run this once in Supabase Dashboard > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.literary_works (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  category text not null default 'poetry' check (category in ('urdu-poetry','english-poetry','prose','quotation')),
  language text not null default 'en',
  excerpt text,
  body text not null default '',
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text,
  cover_url text,
  format text not null default 'print' check (format in ('print','digital','both')),
  price numeric(12,2) not null default 0 check (price >= 0),
  currency text not null default 'PKR',
  inventory integer not null default 0 check (inventory >= 0),
  featured boolean not null default false,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  category text not null default 'reflection',
  excerpt text,
  body text not null default '',
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default ('YS-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,10))),
  customer_name text not null,
  email text not null,
  phone text not null,
  shipping_address text,
  city text,
  payment_method text not null check (payment_method in ('cash_on_delivery','bank_transfer')),
  payment_status text not null default 'unverified' check (payment_status in ('unverified','submitted','verified','refunded')),
  status text not null default 'pending' check (status in ('pending','confirmed','processing','shipped','completed','cancelled')),
  total numeric(12,2) not null default 0,
  customer_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  book_id uuid references public.books(id) on delete set null,
  book_title text not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12,2) not null check (unit_price >= 0)
);

alter table public.literary_works enable row level security;
alter table public.books enable row level security;
alter table public.journal_entries enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- No anonymous table writes. The website uses the service-role key only on
-- server routes; never expose that key in a NEXT_PUBLIC_ variable.
revoke all on public.literary_works, public.books, public.journal_entries, public.orders, public.order_items from anon, authenticated;
grant select on public.books to anon, authenticated;
drop policy if exists "Public may read published books" on public.books;
drop policy if exists "Public may read published books" on public.books;
create policy "Public may read published books" on public.books for select to anon, authenticated using (published = true);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  created_at timestamptz not null default now(),
  read_at timestamptz
);
alter table public.contact_messages enable row level security;
revoke all on public.contact_messages from anon, authenticated;
