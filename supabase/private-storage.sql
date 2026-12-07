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
