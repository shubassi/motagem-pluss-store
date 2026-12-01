# MOTAGEM PLUSS — store

Next.js (App Router) + TypeScript + Tailwind + Drizzle ORM + PostgreSQL (Supabase), deployed on Vercel.

## Environment variables (set in Vercel → Project → Settings → Environment Variables)

| Name | What |
|---|---|
| `DATABASE_URL` | Supabase → Connect → **Transaction pooler** URI (port 6543), with the database password filled in |
| `ADMIN_EMAIL` | Email for the first dashboard login |
| `ADMIN_PASSWORD` | Password for the first dashboard login (hashed on first deploy; change it later from the dashboard) |
| `AUTH_SECRET` | Long random string used to sign admin sessions |

Every build runs `scripts/migrate.mjs`: applies SQL migrations in `drizzle/` and seeds an empty database
from `data/` once. Product photos live in `public/products/<product>/<brand>.jpg` and are never deleted by the app.
