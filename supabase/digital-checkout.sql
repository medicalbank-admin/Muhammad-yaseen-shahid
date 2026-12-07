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
