# Publishing database setup

The author website uses Supabase's free tier for persistent publishing and bookstore data. A free project is sufficient to begin; monitor its free-tier limits. Do not enable a paid plan or add a payment card just to follow these steps.

## 1. Create the database

1. Create a Supabase account and a new project.
2. Open **SQL Editor** in the Supabase dashboard.
3. Open the repository file `supabase/schema.sql`, copy all its contents, paste into SQL Editor and run it.
4. In **Project Settings → API**, copy the Project URL and the service-role (secret) key.

## 2. Add Vercel environment variables

In Vercel → this project → Settings → Environment Variables, add:

- `SUPABASE_URL` — the Project URL.
- `SUPABASE_SERVICE_ROLE_KEY` — the service-role secret key.
- Keep the existing `AUTHOR_ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET`.

Add them to Production and Preview, save, then redeploy. Never put the service-role key in GitHub or a `NEXT_PUBLIC_` variable. It is used only by server routes.

## Current database capabilities

The schema creates tables for literary works, books, journal entries, customer orders and order items. The server-side content API is protected by the existing author-admin session. Public book catalogue reads expose only published books.

## Important launch requirements

Before accepting real orders, complete and test the checkout endpoint, order tracking, stock updates, payment instructions, and private digital-file delivery. Digital book files must live in a private storage bucket and be delivered only after an administrator verifies payment. Do not mark bank transfers as paid automatically. The current site does not claim to accept payments or fulfil orders yet.
