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
