-- FINAL SUPABASE SETUP FOR MUHAMMAD YASEEN SHAHID AUTHOR WEBSITE
-- Run this once in Supabase SQL Editor AFTER supabase/schema.sql.
-- This configures public image storage, private manuscripts, paid eBooks,
-- required service_role grants, and manual bank-transfer digital checkout.
-- Private storage buckets remain private. Never expose the service-role key.

-- ===== supabase/image-storage.sql =====
-- Run once in Supabase SQL Editor for the author website image library.
-- Images are public display assets (book covers and editorial images), not private manuscripts.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'author-media',
  'author-media',
  true,
  8388608,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
set public = true,
    file_size_limit = 8388608,
    allowed_mime_types = excluded.allowed_mime_types;

alter table public.literary_works
  add column if not exists image_url text;

alter table public.journal_entries
  add column if not exists image_url text;

-- Book cover_url already exists in the publishing schema.


-- ===== supabase/private-storage.sql =====
-- Private file storage for the author publishing studio.
-- Run in Supabase SQL Editor after schema.sql and image-storage.sql.
-- These buckets are PRIVATE: do not change public to true.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('private-manuscripts','private-manuscripts',false,52428800,
   array['application/pdf','application/epub+zip','application/msword',
   'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
   'application/vnd.oasis.opendocument.text']),
  ('paid-ebooks','paid-ebooks',false,52428800,
   array['application/pdf','application/epub+zip'])
on conflict (id) do update
set public = false,
    file_size_limit = 52428800,
    allowed_mime_types = excluded.allowed_mime_types;

alter table public.literary_works
  add column if not exists manuscript_path text;

alter table public.books
  add column if not exists digital_file_path text;

-- The server uses the Supabase service-role key. It must never be sent to
-- the browser or stored in a NEXT_PUBLIC_ variable.
grant usage on schema public to service_role;
grant select, insert, update, delete
  on table public.literary_works, public.books, public.journal_entries,
  public.orders, public.order_items, public.contact_messages
  to service_role;
grant usage, select on all sequences in schema public to service_role;

-- Public catalogue readers may see book metadata, never the private object path.
revoke select on public.books from anon, authenticated;
grant select (
  id, title, slug, description, cover_url, format, price, currency,
  inventory, featured, published, created_at, updated_at
) on public.books to anon, authenticated;

-- Keep private buckets private. Uploads and signed URLs are created only by
-- authenticated server routes after the author session / order is verified.
select id, name, public, file_size_limit
from storage.buckets
where id in ('private-manuscripts','paid-ebooks')
order by id;


-- ===== supabase/digital-checkout.sql =====
-- Enable manual bank-transfer orders for digital editions.
-- Run after schema.sql and private-storage.sql in Supabase SQL Editor.
-- Digital downloads remain locked until the author marks payment_status = 'verified'.

drop function if exists public.create_book_order(text,text,text,text,text,text,jsonb);

create or replace function public.create_book_order(
  p_customer_name text,
  p_email text,
  p_phone text,
  p_shipping_address text,
  p_city text,
  p_customer_note text,
  p_items jsonb,
  p_payment_method text
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  item jsonb;
  b public.books%rowtype;
  q integer;
  total_amount numeric(12,2) := 0;
  new_order public.orders%rowtype;
begin
  if p_payment_method is null or p_payment_method not in ('cash_on_delivery','bank_transfer') then
    raise exception 'Invalid payment method.';
  end if;
  if jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) < 1
     or jsonb_array_length(p_items) > 20 then
    raise exception 'Invalid cart.';
  end if;

  for item in select * from jsonb_array_elements(p_items) loop
    q := (item->>'quantity')::integer;
    if q < 1 or q > 20 then raise exception 'Invalid quantity.'; end if;

    select * into b
      from public.books
      where id = (item->>'book_id')::uuid and published = true
      for update;

    if not found then raise exception 'A selected book is no longer available.'; end if;

    if b.format = 'digital' then
      if p_payment_method <> 'bank_transfer' then
        raise exception 'Digital editions require bank transfer and payment verification.';
      end if;
      if b.digital_file_path is null or b.digital_file_path = '' then
        raise exception 'The digital edition is not ready for sale yet.';
      end if;
    else
      if b.inventory < q then raise exception 'Insufficient stock for %.', b.title; end if;
    end if;

    total_amount := total_amount + (b.price * q);
  end loop;

  insert into public.orders(
    customer_name,email,phone,shipping_address,city,payment_method,
    payment_status,status,total,customer_note
  )
  values(
    p_customer_name,p_email,p_phone,nullif(p_shipping_address,''),nullif(p_city,''),
    p_payment_method,'unverified','pending',total_amount,p_customer_note
  )
  returning * into new_order;

  for item in select * from jsonb_array_elements(p_items) loop
    q := (item->>'quantity')::integer;
    select * into b from public.books where id = (item->>'book_id')::uuid for update;

    if b.format <> 'digital' then
      update public.books set inventory = inventory - q, updated_at = now() where id = b.id;
    end if;

    insert into public.order_items(order_id,book_id,book_title,quantity,unit_price)
    values(new_order.id,b.id,b.title,q,b.price);
  end loop;

  return jsonb_build_object(
    'id',new_order.id,
    'order_number',new_order.order_number,
    'total',new_order.total,
    'payment_method',new_order.payment_method,
    'payment_status',new_order.payment_status
  );
end;
$$;

revoke all on function public.create_book_order(text,text,text,text,text,text,jsonb,text)
  from public, anon, authenticated;
grant execute on function public.create_book_order(text,text,text,text,text,text,jsonb,text)
  to service_role;

grant usage on schema public to service_role;
grant select, insert, update, delete
  on table public.literary_works, public.books, public.journal_entries,
  public.orders, public.order_items, public.contact_messages
  to service_role;
grant usage, select on all sequences in schema public to service_role;
