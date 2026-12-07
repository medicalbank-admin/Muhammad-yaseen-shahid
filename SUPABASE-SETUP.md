# Publishing database and secure file setup

The author website uses Supabase's free tier for publishing data and file storage. A free project is sufficient to begin; monitor free-tier limits. Do not enable a paid plan or add a payment card just to follow these steps.

## 1. Create the database

1. Open your Supabase project and choose **SQL Editor**.
2. Open **supabase/schema.sql** in this GitHub repository, copy all of it, paste into SQL Editor and run it.
3. If you have not already run it, run **supabase/image-storage.sql** to create the public **author-media** bucket for book covers and editorial images.
4. Run **supabase/private-storage.sql**. It creates two **private** buckets:
   - **private-manuscripts** — unpublished manuscripts and source documents.
   - **paid-ebooks** — PDF / EPUB files delivered only after payment verification.
5. Run **supabase/digital-checkout.sql** to enable bank-transfer orders for ready digital editions. Existing COD print-book checkout remains available.

Run each script once. The scripts use safe IF NOT EXISTS / upsert operations where applicable.

## 2. Configure Vercel

In Vercel → this project → Settings → Environment Variables, add or confirm:

- **SUPABASE_URL** — the root Project URL, for example https://YOUR-PROJECT-REF.supabase.co (do not append /rest/v1).
- **SUPABASE_SERVICE_ROLE_KEY** — the service-role secret key.
- **AUTHOR_ADMIN_PASSWORD** — your private author-dashboard password.
- **ADMIN_SESSION_SECRET** — a random secret of at least 32 characters.

Add them to Production and Preview, save, then redeploy. Never put the service-role key in GitHub or a NEXT_PUBLIC_ variable. It is used only by server routes. Never paste it into chat.

## 3. Publish a literary work or book

1. Open /admin and sign in.
2. Open **Content studio**.
3. Create and save the work or book first.
4. Edit that saved record to attach a private manuscript or eBook file. The private-file field appears only after the record has an ID.
5. Upload a book cover or public editorial image through its separate image field.

The public **author-media** bucket is for images only. Never upload paid eBooks or unpublished manuscripts there. The private upload endpoint creates a time-limited signed upload URL and sends the file directly from the browser to Supabase (up to 50 MB), avoiding the Vercel request-size limit. It stores only object paths in the database; it does not create public URLs. Public image uploads are limited to 4 MB.

## 4. Digital order and download flow

- A digital edition can be added to the cart only after its private PDF / EPUB has been attached.
- Customers place a bank-transfer order. The website does not pretend that payment has been received.
- The customer contacts the author through the Contact page and includes the order reference to receive payment instructions.
- In **Customer orders**, verify the payment manually by changing payment status to **verified**.
- The customer enters the order reference and checkout email in **Order tracking**. A download link appears only for verified purchases.
- The download route checks order ownership, payment status and the purchased book, then issues a short-lived signed link. The underlying bucket remains private.

This initial release uses manual payment verification; no payment gateway or automatic bank reconciliation is connected. Do not mark an order verified until funds have actually arrived.

## 5. Database permissions

The private-storage script grants the server's service_role access to publishing and order tables. It also limits public books reads to catalogue metadata so anonymous visitors cannot query digital_file_path. Do not grant public access to manuscript paths, order records, contact messages or private storage objects.

## Current capabilities

- Public author website, literary library, journal, bookstore and contact form.
- Author-only publishing studio with image uploads and private manuscript / eBook uploads.
- Customer cart, COD print orders, manual bank-transfer orders, order tracking and an order-management dashboard.
- Private digital delivery after the author verifies payment.

Shipping charges are not calculated by the website; the customer is told they will be confirmed separately before dispatch. Digital access is not automatic until the author verifies payment.