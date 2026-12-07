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
grant select (
  id, title, slug, description, cover_url, format, price, currency,
  inventory, featured, published, created_at, updated_at
) on public.books to anon, authenticated;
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

-- Atomic cash-on-delivery order placement. The client never supplies prices.
create or replace function public.create_book_order(
 p_customer_name text,p_email text,p_phone text,p_shipping_address text,p_city text,p_customer_note text,p_items jsonb
) returns jsonb language plpgsql security definer set search_path=public as $$
declare item jsonb; b public.books%rowtype; q integer; total_amount numeric(12,2):=0; new_order public.orders%rowtype;
begin
 if jsonb_typeof(p_items)<>'array' or jsonb_array_length(p_items)<1 or jsonb_array_length(p_items)>20 then raise exception 'Invalid cart.'; end if;
 for item in select * from jsonb_array_elements(p_items) loop
  q:=(item->>'quantity')::integer;
  if q<1 or q>20 then raise exception 'Invalid quantity.'; end if;
  select * into b from public.books where id=(item->>'book_id')::uuid and published=true for update;
  if not found then raise exception 'A selected book is no longer available.'; end if;
  if b.format='digital' then raise exception 'Digital checkout is not open yet.'; end if;
  if b.inventory<q then raise exception 'Insufficient stock for %.',b.title; end if;
  total_amount:=total_amount+(b.price*q);
 end loop;
 insert into public.orders(customer_name,email,phone,shipping_address,city,payment_method,payment_status,status,total,customer_note)
 values(p_customer_name,p_email,p_phone,p_shipping_address,p_city,'cash_on_delivery','unverified','pending',total_amount,p_customer_note)
 returning * into new_order;
 for item in select * from jsonb_array_elements(p_items) loop
  q:=(item->>'quantity')::integer;
  select * into b from public.books where id=(item->>'book_id')::uuid for update;
  update public.books set inventory=inventory-q,updated_at=now() where id=b.id;
  insert into public.order_items(order_id,book_id,book_title,quantity,unit_price) values(new_order.id,b.id,b.title,q,b.price);
 end loop;
 return jsonb_build_object('id',new_order.id,'order_number',new_order.order_number,'total',new_order.total);
end; $$;
revoke all on function public.create_book_order(text,text,text,text,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.create_book_order(text,text,text,text,text,text,jsonb) to service_role;
