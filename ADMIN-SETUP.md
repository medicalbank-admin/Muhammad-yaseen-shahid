# Private author dashboard setup

The dashboard login is available at /admin. The dashboard itself is protected on the server and uses a signed, HTTP-only cookie.

## Required server environment variables

Set both values in the hosting provider's environment settings (for example, Vercel → Project → Settings → Environment Variables):

- AUTHOR_ADMIN_PASSWORD: a unique password of at least 14 characters.
- ADMIN_SESSION_SECRET: a random secret of at least 32 characters.

Do not add either value to source code, commit them to GitHub, or prefix them with NEXT_PUBLIC_. Redeploy after adding or changing environment variables.

Until both values are configured, login deliberately returns a configuration error and grants no access.

## Current scope

This phase establishes authentication and a protected dashboard shell. The content workspaces are placeholders, not yet connected to persistent storage. The next phase must connect a database for published content and private object storage for manuscripts and paid digital editions. Never use public PDF URLs for purchased books.
