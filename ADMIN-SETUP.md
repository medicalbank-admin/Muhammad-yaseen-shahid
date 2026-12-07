# Private author dashboard setup

The dashboard login is available at /admin. The dashboard itself is protected on the server and uses a signed, HTTP-only cookie.

## Required server environment variables

Set both values in the hosting provider's environment settings (for example, Vercel → Project → Settings → Environment Variables):

- AUTHOR_ADMIN_PASSWORD: a unique password of at least 14 characters.
- ADMIN_SESSION_SECRET: a random secret of at least 32 characters.

Do not add either value to source code, commit them to GitHub, or prefix them with NEXT_PUBLIC_. Redeploy after adding or changing environment variables.

Until both values are configured, login deliberately returns a configuration error and grants no access.

## Dashboard areas

After the Supabase setup in `SUPABASE-SETUP.md`, the dashboard can manage literary works, books, journal entries, contact messages and customer orders. The media library and private digital-book delivery are not enabled yet. Never publish paid manuscript or eBook files through public URLs.
