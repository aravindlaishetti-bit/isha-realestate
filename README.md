# ISHA REALESTATE Website

Premium real estate platform for **ISHA REALESTATE** (*"Explore Properties. Find Your Place."*), Hyderabad, Telangana — built with Next.js 16 App Router, TypeScript, Tailwind CSS v4, Framer Motion, and Supabase (Auth, Postgres with RLS, Storage).

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

Environment variables (in `.env.local`, never committed):
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`)
- `NEXT_PUBLIC_SITE_URL` (optional for local dev; set to your production domain in production)

## Supabase setup (required owner step)

Database tables, RLS policies, and Storage buckets are **not** created automatically at runtime. Run:

`supabase/migrations/20261229000000_isha_platform_setup.sql`

in **Supabase Dashboard → SQL Editor**, then provision your first admin user in `admin_users`. Full step-by-step instructions are in **`supabase/README.md`** and **`HANDOVER.md`**.

## Production build & checks

```bash
npx tsc --noEmit
npm run lint
npm run build
npm run start
```

## Pages

**Public:**
- `/` — Home (hero, featured published properties, buy/sell, clear title guidance intro, services, location highlights, site visit, contact CTA)
- `/buy-land` — Buy-land browsing & buying enquiries
- `/sell-land` — Selling assistance, seller enquiry with photo attachments & WhatsApp
- `/lands` — All Lands explorer (search, location, land type, size, budget, availability filters; only `published` listings)
- `/properties` — Listings + Clear Title Guidance (`#clear-title-guidance`)
- `/properties/[slug]` — Property detail (only published listings; gallery, enquiry & site visit forms, JSON-LD)
- `/services` — Services offered by ISHA REALESTATE
- `/about` — Brand introduction, purpose, customer-first approach
- `/contact` — Phone, WhatsApp, Email, Instagram and enquiry form
- `/privacy-policy` — Privacy policy covering database storage, authentication, cookies, storage, and WhatsApp

**Customer auth:** `/login`, `/register`, `/forgot-password`, `/reset-password`, `/account` (protected), `/auth/callback`.

**Admin (protected by Supabase Auth + `public.admin_users` allowlist + RLS):**
- `/admin/login` — **only** admin auth page (no admin registration, forgot-password, or reset-password routes)
- `/admin/dashboard`, `/admin/properties`, `/admin/properties/new`, `/admin/properties/[id]/edit`, `/admin/enquiries`, `/admin/contact-messages`, `/admin/site-visits`, `/admin/chatbot`, `/admin/settings`

## Project structure

- `app/(site)/` — Public and customer-auth pages (shared header/footer/WhatsApp/chatbot layout)
- `app/admin/` — Standalone admin login + protected admin route group
- `app/api/` — Public form/chatbot endpoints and admin-only CRUD/upload/settings endpoints
- `app/auth/callback/` — Supabase Auth code-exchange route handler
- `proxy.ts` + `lib/supabase/` — Session cookie refresh, first-line route guards, browser/server clients (anon key only)
- `lib/auth/` — Server admin membership verification (`admin_users` + `getUser()`)
- `lib/data/` — Supabase queries and resilient insert/update helpers
- `lib/security/` — Rate limiting, honeypot guard, magic-byte image validation
- `lib/chatbot/` — Rule-based chatbot engine (works locally, conversations logged best-effort)
- `supabase/migrations/` — Idempotent, non-destructive SQL migration (preserves `public.enquiries`)
- `components/ui/` — Reusable UI and forms; `components/admin/` — Admin managers & forms
- `public/images/` — Licensed illustrative stock images (see `public/images/ASSET-SOURCES.md`)

## Notes

- Property listings come from Supabase (`properties` + `property_images`). Only `published` properties appear publicly; drafts are blocked by RLS. Manage them in **Admin → Properties**.
- Public forms open pre-filled WhatsApp messages **and** save to Supabase with honest saved vs WhatsApp-only status. No login is needed to browse or enquire.
- Public users can **never read** enquiries, contact messages, site visit requests, or chatbot logs — enforced by both SQL `REVOKE` grants and RLS policies.
- See `HANDOVER.md` for the complete 12-section owner guide, security model, and verification report.
