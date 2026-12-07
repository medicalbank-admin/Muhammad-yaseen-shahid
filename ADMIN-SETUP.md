# Private author dashboard setup

The dashboard login is available at /admin. The dashboard itself is protected on the server and uses a signed, HTTP-only cookie.

## Required server environment variables

Set these in Vercel → Project → Settings → Environment Variables:

- **AUTHOR_ADMIN_PASSWORD**: a unique password of at least 14 characters.
- **ADMIN_SESSION_SECRET**: a random secret of at least 32 characters.
- **SUPABASE_URL**: the root Supabase Project URL (no /rest/v1 suffix).
- **SUPABASE_SERVICE_ROLE_KEY**: the Supabase service-role secret.

Do not add any secret to source code, commit it to GitHub, or prefix it with NEXT_PUBLIC_. Redeploy after adding or changing environment variables. Never share the service-role key.

Until the author authentication values are configured, login deliberately grants no access.

## Dashboard workspaces

- **Content studio:** create, edit, publish and remove literary works, books and journal entries.
- **Public images:** upload book covers and editorial images to the public author-media bucket.
- **Private manuscripts:** attach source documents to a saved literary work. These are stored in the private private-manuscripts bucket and have no public URL.
- **Paid eBooks:** attach a PDF or EPUB to a saved book. These are stored in the private paid-ebooks bucket.
- **Inbox:** review and mark contact messages as read.
- **Customer orders:** review customer details, fulfil print orders and manually verify bank-transfer payments.

Run supabase/schema.sql, supabase/image-storage.sql, supabase/private-storage.sql and supabase/digital-checkout.sql in that order. See SUPABASE-SETUP.md for the complete procedure.

## Digital delivery safeguards

The public catalogue never selects or displays private file paths. A digital download is issued only when the order reference and checkout email match an order, the purchased book is in that order, and the author has set the payment status to verified. The download endpoint creates a short-lived signed URL. Keep the private buckets private.

Manual payment verification is used; no payment gateway is connected. Only mark payment as verified after confirming receipt of funds.