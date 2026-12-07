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

The schema creates tables for literary works, books, journal entries, customer orders, order items and contact messages. The author dashboard includes a content editor, inbox and order-management area. The public library, journal and bookstore read only published records. Physical print editions can be ordered using cash on delivery; the order function checks current prices and stock on the server and creates the order transactionally. Customers can track an order using its reference and checkout email.

## Important launch requirements

The print-book checkout currently supports cash on delivery only. It creates pending orders, calculates prices on the server, checks and deducts stock, and provides order lookup by order reference plus checkout email. Shipping charges are not calculated by the website; the customer is told they will be confirmed separately before dispatch. The administrator must review orders and update fulfilment/payment status.

Digital editions are listed as forthcoming and cannot be purchased yet. Private storage, verified digital payment, secure reader-library delivery, bank-transfer instructions, and upload management still need to be configured before selling eBooks. Do not publish paid manuscript or eBook files through public URLs.
