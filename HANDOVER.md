# ISHA REALESTATE — Production Handover & Owner Guide

Brand: **ISHA REALESTATE** — *"Explore Properties. Find Your Place."*
Location: Hyderabad, Telangana · Phone: `9991117748` · WhatsApp: `+919991117748`
Email: `isharealestateofficial@gmail.com` · Instagram: `https://www.instagram.com/isha_realestate_official/`

> **Nothing has been committed, pushed, or deployed.** All changes are local and uncommitted in your working tree on top of your existing work. No environment variable values or secret keys appear in this document.

---

## 1. Architecture & Route Structure

The app is Next.js 16.5.1 (App Router) + React 19 + Tailwind CSS v4 + Supabase Auth/Postgres/Storage. Authorization is enforced through **session-bound Supabase clients (`@supabase/ssr`, anon key only) + Postgres Row Level Security (RLS)**. No `service_role` key is used anywhere in the app.

**Route groups (URLs are unchanged by route groups):**
- `app/(site)/layout.tsx` — public/customer layout with `Header`, `Footer`, `FloatingWhatsApp`, `LiveChatbot`, and `RealEstateAgent` JSON-LD, all hydrated with business settings from `getSiteSettings()`.
- `app/admin/login/page.tsx` — standalone admin login outside the protected layout.
- `app/admin/(protected)/layout.tsx` — protected admin shell; calls `requireAdminPage()` (redirects unauthenticated users to `/admin/login?next=...` and non-admins to `/admin/login?error=unauthorized`).
- `proxy.ts` → `lib/supabase/proxy.ts` — root Next.js 16 proxy (middleware replacement): refreshes Supabase session cookies, redirects unauthenticated users away from real protected admin pages and `/account`, and returns `401` JSON for unauthenticated `/api/admin/*` calls (except `/api/admin/auth/login` and `/api/admin/auth/logout`).

**Public routes:**
`/` · `/buy-land` · `/sell-land` · `/lands` · `/properties` (includes `#clear-title-guidance` and links to `/lands`) · `/properties/[slug]` (only `published` rows; drafts and missing slugs return `notFound()` / 404) · `/services` · `/about` · `/contact` (Phone, WhatsApp, Email, Instagram + ContactForm) · `/privacy-policy`.

Legacy URL redirects (`next.config.ts`, permanent):
- `/clear-title-guidance` → `/properties#clear-title-guidance`
- `/site-visit` → `/#site-visit`
- `/locations` → `/about`

**Customer auth routes:**
`/login`, `/register`, `/forgot-password`, `/reset-password`, `/account` (requires login), and `/auth/callback` (route handler exchanging PKCE `code` via `exchangeCodeForSession`; `type=recovery` redirects to `/reset-password`).

**Admin routes (`/admin/login` is the ONLY admin auth page):**
- `/admin` → redirects to `/admin/dashboard`.
- Sidebar items: **Dashboard** (`/admin/dashboard`), **Properties** (`/admin/properties`), **Add Property** (`/admin/properties/new`), **Enquiries** (`/admin/enquiries`), **Contact Messages** (`/admin/contact-messages`), **Site Visit Requests** (`/admin/site-visits`), **Chatbot Conversations** (`/admin/chatbot`), **Settings** (`/admin/settings`), and **Logout**.
- Property edit page: `/admin/properties/[id]/edit`.
- There are deliberately **NO** `/admin/register`, `/admin/forgot-password`, or `/admin/reset-password` pages — all return a real `404`, and `/admin/login` has no forgot-password or sign-up links.

**API routes:**
- Public (rate-limited, validated, honeypot-protected): `POST /api/enquiries`, `POST /api/enquiries/seller-images`, `POST /api/contact`, `POST /api/site-visits`, `POST /api/chatbot/log`.
- Auth: `POST /api/admin/auth/login` (verifies Supabase password login **and** `admin_users` membership; signs out non-admins immediately), `POST /api/admin/auth/logout`, `GET /auth/callback`.
- Admin-only (guarded by `adminApiGuard()` + RLS): CRUD and upload/image routes under `/api/admin/properties*` (`POST /api/admin/properties/upload`, `/api/admin/properties/[id]/images`), PATCH/DELETE under `/api/admin/enquiries/[id]`, `/api/admin/contact-messages/[id]`, `/api/admin/site-visits/[id]`, `POST /api/admin/enquiries/signed-urls`, `GET|DELETE /api/admin/chatbot/[id]`, `PUT /api/admin/settings`.

---

## 2. Environment Variables (names only — never commit real values)

| Variable | Required? | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Your Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes* | Supabase public `anon` key (used with RLS + user session cookies). |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | *Alternative to anon key | Supported as fallback if using new Supabase publishable keys. |
| `NEXT_PUBLIC_SITE_URL` | Recommended for production | Base URL for canonical tags, Open Graph, JSON-LD, `robots.txt`, and `sitemap.xml`. Falls back to `https://isharealestate.in` in `lib/constants.ts` when unset. |

- Local `.env.local` on this machine is already populated with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (a duplicate `.env.local` that had been placed inside `app/(site)/about/` was removed after confirming root `.env.local` had the keys).
- `.env.local` is git-ignored. **When deploying, add the variables in your hosting provider's dashboard.**
- Do **not** create or expose `SUPABASE_SERVICE_ROLE_KEY` in this project — the architecture is intentionally built to work securely without it.

---

## 3. Supabase Project Setup Status & Required Owner Action

**Current live Supabase status (verified during this session):**
- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` connect to your live project.
- `public.enquiries` **exists** and correctly denies anonymous `SELECT` (permission denied).
- The new tables (`properties`, `admin_users`, `site_settings`, `contact_messages`, `site_visit_requests`, `chatbot_conversations`, `chatbot_messages`) and the `property-images` bucket **do NOT exist yet** in the live project (`PGRST205` table-not-found responses). Public pages and the admin pages handle this gracefully with setup banners rather than crashing.

**Owner-only action required (nobody else has the Supabase owner access to do this):**
Run the full SQL migration `supabase/migrations/20261229000000_isha_platform_setup.sql` in **Supabase Dashboard → SQL Editor**.
Follow the step-by-step instructions in **`supabase/README.md`**.

Until you run this SQL:
- Public pages, header/footer, chatbot, and WhatsApp all still work normally.
- `/lands` and `/properties` show an honest empty/coming-soon state (no fake listings are shown).
- Admin dashboard and lists display a "Database table not found — run SQL migration" notice.
- Property CRUD and image uploads will not save until the tables, RLS, and buckets exist.

---

## 4. Database Schema & Safety of Existing `public.enquiries`

The migration `supabase/migrations/20261229000000_isha_platform_setup.sql` is wrapped in `BEGIN; ... COMMIT;` and is **idempotent** (`CREATE TABLE IF NOT EXISTS`, `ADD COLUMN IF NOT EXISTS`, `CREATE OR REPLACE FUNCTION`, `DROP POLICY IF EXISTS` only on policies owned by this script).

**`public.enquiries` is preserved:**
- Never dropped, truncated, renamed, or recreated if it exists.
- All existing rows and existing columns are untouched:
  `id, intent, name, phone, location, land_type, size, budget, message, status, created_at` (plus `email` if already present).
- Only optional columns are added if missing: `email text`, `admin_notes text`, `attachments text[]`, `updated_at timestamptz`.
- Column type / legacy constraint resilience:
  - If live `size`/`budget` are `numeric` and a user enters text like `"200 sq yards"`, `insertPublicEnquiry` (`lib/data/enquiries.ts`) retries with numeric values (or `0`) and **preserves the exact original text inside `message`** ("Original Size: ...", "Original Budget: ...").
  - If live `status` has a `CHECK` constraint expecting `'New'` instead of `'new'`, insert and admin updates automatically retry Title-case.
  - If `admin_notes` is missing on a legacy table, status changes still succeed and the UI shows honest messages rather than pretending notes were saved.

**Other tables created by the migration:**
- `properties` — `id` (uuid), `title`, `slug` (unique), `description`, `location`, `address`, `price` (numeric INR), `land_size`, `land_type`, `availability_status` (`available` | `coming-soon` | `sold`), `publication_status` (`draft` | `published`), `featured` (bool), `highlights` (text[]), `created_at`, `updated_at`.
- `property_images` — `id`, `property_id` (FK, `ON DELETE CASCADE`), `image_url`, `storage_path`, `alt_text`, `sort_order`, `created_at`.
- `contact_messages` — `name`, `email`, `phone`, `subject`, `message`, `status` (`new` | `read` | `replied` | `closed`), `admin_notes`, timestamps.
- `site_visit_requests` — `customer_name`, `phone`, `email`, `property`, `preferred_date` (date), `preferred_time`, `message`, `status` (`new` | `confirmed` | `completed` | `cancelled`), `admin_notes`, timestamps.
- `chatbot_conversations` & `chatbot_messages` — session UUID keyed, `last_message_at` maintained automatically by a `SECURITY DEFINER` trigger `touch_chatbot_conversation()`.
- `admin_users` — `user_id` (PK, FK to `auth.users`), `email`, `is_active` (bool, default true), timestamps.
- `site_settings` — single row `id = 1` with `business_phone`, `whatsapp_number`, `business_email`, `instagram_url`, `tagline`, `location_text`, `notification_email`, `private_notes`.

---

## 5. Supabase Storage Buckets, Policies & Upload Pipeline

Two buckets are created by the migration SQL (and documented for manual fallback in `supabase/README.md`):

### `property-images` (Public)
- Public read; **only active admins** (`public.is_admin()`) can `INSERT`, `UPDATE`, or `DELETE` objects.
- Max size **5 MB**; allowed MIME types `image/jpeg`, `image/png`, `image/webp`, `image/avif`.
- Server route `POST /api/admin/properties/upload`:
  - Requires admin session (`adminApiGuard()`) + rate limit.
  - Validates file size, declared MIME type, and **file magic bytes** (`lib/security/file-validation.ts`) so renamed scripts/executables cannot be uploaded.
  - Stores under `properties/<propertyId>/<uuid>.<ext>` and returns `{ image_url, storage_path }`.
  - Then `POST /api/admin/properties/[id]/images` inserts the DB row in `property_images`.
- `PropertyForm` behavior:
  - **Create mode:** files are previewed locally in the browser immediately; after the property row is created, pending files upload to the new property's ID and are attached automatically.
  - **Edit mode:** files upload right away; supports multi-select, reorder (move left/right, persisted via `PUT .../images` `{ updates }`), alt-text, remove (deletes DB row and Storage object), external `https://` image URL add, and progress/status messages.
  - Deleting a property also removes its files from `property-images` Storage.
- `next.config.ts` allows `**.supabase.co` image optimization, and `SafeImage` renders external non-Supabase `https://` URLs via native `<img>` so third-party URLs never crash `next/image`.

### `seller-enquiry-images` (Private)
- Public (`anon`) can **INSERT only** into paths starting with `sellers/` (and is explicitly blocked from reading/listing).
- Only admins can `SELECT`/`DELETE`.
- `POST /api/enquiries/seller-images` accepts multipart FormData `files` (up to 5 images, 5 MB each), validates magic bytes/MIME/size (`validateImageFileContent`), and uploads under `sellers/<date>/<uuid>.<ext>`. Property images allow up to 20 per property (`MAX_PROPERTY_IMAGES`).
- Admin Enquiries page fetches 1-hour signed preview URLs via `POST /api/admin/enquiries/signed-urls` (also extracts legacy `seller-enquiry-images:<path>` references stored in `message`).

---

## 6. Row Level Security, `is_admin()` & Public vs Private Settings

- **RLS is enabled on every table** in the schema.
- **`public.is_admin()`** is a `STABLE SECURITY DEFINER` SQL function (`SET search_path = public`) that checks:
  `EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid() AND is_active = true)`.
- **Properties & property_images:** public `SELECT` policy is `publication_status = 'published' OR public.is_admin()` (and child images require the parent to be published). Drafts are hidden **at the database layer**, not just in page queries. Mutations require `public.is_admin()`.
- **Public-write tables (`enquiries`, `contact_messages`, `site_visit_requests`, `chatbot_*`):**
  - Explicit `REVOKE ALL ... FROM anon` followed by `GRANT INSERT` only (protects against permissive Supabase default table privileges too).
  - Public insert policies force `status` to `'new'` (or null using DB default) and valid `intent`.
  - `SELECT`, `UPDATE`, `DELETE` policies all require `TO authenticated USING (public.is_admin())`.
  - **Nobody can read enquiries, contact messages, site visit requests, or chatbot history from the public website or browser client.** Only logged-in admins can.
- **Settings privacy:**
  - Base table `site_settings` has **no** grants or policies for `anon` and uses `public.is_admin()` for `authenticated`.
  - Public pages read from `public.public_site_settings` (`security_barrier = true` view) which projects **only** the 7 public business fields (`id, business_phone, whatsapp_number, business_email, instagram_url, tagline, location_text, updated_at`).
  - Private fields `notification_email` and `private_notes` are **never** exposed in that view and are visible only to admins in `/admin/settings`.
- Saving settings calls `revalidatePath("/", "layout")` and property mutations call `revalidatePath` on `/`, `/lands`, `/properties`, `/buy-land`, `/sell-land`, `/sitemap.xml`, and affected `/properties/[slug]` URLs so public pages update promptly.

---

## 7. Admin Provisioning, Revocation & Why Metadata Is Never Trusted

Admin access requires **both**:
1. A valid Supabase Auth user session verified server-side via `supabase.auth.getUser()`, and
2. A row in `public.admin_users` with `user_id = user.id` and `is_active = true` (`checkAdminMembership` in `lib/auth/admin.ts` and `public.is_admin()` in SQL).

`user_metadata` and client claims are **never** trusted for admin decisions — customers editing their profile metadata can never become admins.

### Owner-only: provision your first admin

1. Supabase Dashboard → **Authentication → Users → Add user → Create new user**.
2. Enter email + strong password, enable **Auto Confirm User**, click **Create user**.
3. Run in **SQL Editor** (replace the email):

```sql
INSERT INTO public.admin_users (user_id, email, is_active)
SELECT id, email, true
FROM auth.users
WHERE lower(email) = lower('you@example.com')
ON CONFLICT (user_id)
DO UPDATE SET is_active = true, email = EXCLUDED.email;
```

4. Sign in at **`https://<your-domain>/admin/login`** (local: `http://localhost:3000/admin/login`).

- To deactivate an admin temporarily: `UPDATE public.admin_users SET is_active = false WHERE email = 'them@example.com';`
- To remove an admin: delete their row from `public.admin_users`.

---

## 8. Admin Panel Rules & Daily Workflow

- **Only login route:** `/admin/login`.
  - No admin registration, no admin forgot-password link, no admin password-recovery flow.
  - `/admin/register`, `/admin/forgot-password`, `/admin/reset-password` return **404**.
  - Login POST `/api/admin/auth/login` is rate-limited (8 attempts per 10 minutes per IP) and immediately signs out non-admin accounts that try to authenticate there (`403 Access denied`).
- **Protected pages & APIs:** every admin page calls `requireAdminPage()` server-side, and every `/api/admin/*` handler calls `adminApiGuard()` (plus Postgres RLS enforces the same check independently).
- **Dashboard (`/admin/dashboard`):** real database counts (`count: 'exact', head: true`) for properties, published, drafts, sold, new enquiries, contact messages, site visits, and chatbot conversations, plus recent enquiries and recent properties. No placeholder numbers.
- **Properties:** create/edit/delete, publish/unpublish, mark available/sold/coming-soon, feature/unfeature, slug uniqueness (409 friendly message on duplicates), search and filters.
- **Enquiries:** statuses **New / Contacted / Qualified / Closed**, intent filter (Buy/Sell), full-text search, detail modal, internal notes, status dropdowns, WhatsApp one-click contact, email link, seller photo previews (signed URLs), delete with confirmation dialog.
- **Contact Messages:** statuses **New / Read / Replied / Closed**, search, notes, `mailto:` and WhatsApp links, delete confirmation.
- **Site Visit Requests:** statuses **New / Confirmed / Completed / Cancelled**, preferred date/time & property display, search, notes, WhatsApp contact, delete confirmation.
- **Chatbot Conversations:** newest-first list with message counts, click to load full thread, delete conversation (cascades messages) with confirmation.
- **Settings:** edit business phone, WhatsApp number, email, Instagram URL, tagline, location text (reflected in Header, Footer, Contact page, WhatsApp links), plus private notification email and private notes.
- **Logout:** POST `/api/admin/auth/logout` clears the server session and redirects to `/admin/login`.
- All admin routes send `X-Robots-Tag: noindex, nofollow` and `Cache-Control: no-store, private` headers.

---

## 9. Customer Authentication, Password Reset & Supabase Auth URLs

Customer auth pages (inside `app/(site)/`):
- `/login` — email/password sign-in via browser Supabase client (`signInWithPassword`), redirects safely to validated `next` or `/account`. Displays confirmation message after password reset (`?reset=success`).
- `/register` — `signUp` with `full_name` and `phone` in `user_metadata` (purely informational for account display, never used for permissions), sets `emailRedirectTo` to `/auth/callback`. Handles both immediate session (when email confirmation is off) and check-your-email state.
- `/forgot-password` — calls `resetPasswordForEmail` with `redirectTo: <origin>/auth/callback?type=recovery`. Shows a neutral message so email existence is not leaked.
- `/reset-password` — verifies an active recovery session (from `/auth/callback` code exchange or hash tokens handled by Supabase client), calls `updateUser({ password })` (minimum 8 characters), then **signs out** and redirects to `/login?reset=success` as required.
- `/account` — server-protected customer profile page showing name, email, phone, sign-out button, and quick links to browse/enquire. Customers never receive admin rights unless explicitly added to `admin_users`.
- `/auth/callback` — exchanges `code` for session server-side; `type=recovery` → `/reset-password`, otherwise safe relative `next` (open-redirect protected).

**Public browsing and enquiries never require login.** Any visitor can view all public pages, submit enquiries, request site visits, send contact messages, and use WhatsApp/chatbot.

### Owner-only: Supabase Auth URL Configuration (REQUIRED for reset links to work)

In **Supabase Dashboard → Authentication → URL Configuration**:

1. **Site URL:** your production domain (`https://yourdomain.com`), or `http://localhost:3000` for local-only testing.
2. **Redirect URLs** — add each of these:
   - `http://localhost:3000/auth/callback`
   - `http://localhost:3000/**`
   - `https://<your-domain>/auth/callback` (e.g. `https://isharealestate.in/auth/callback`)
   - `https://<your-domain>/**`

3. **Custom SMTP (recommended before launch):** Supabase's built-in email service is rate-limited for testing. Configure production SMTP under **Authentication → SMTP Settings** (Resend, SendGrid, SES, Postmark, or Google Workspace SMTP with app password) so customer registration confirmations and password resets always arrive reliably.

---

## 10. Forms, WhatsApp, Rate Limiting & Chatbot Behavior

- **WhatsApp + Database hybrid (never lose a lead):** `EnquiryForm`, `ContactForm`, and `SiteVisitForm` open WhatsApp **synchronously inside the click/submit gesture** (`window.open(waUrl, "_blank", "noopener,noreferrer")`) so mobile and desktop popup blockers do not block it, then `POST` to the corresponding API route to save to Supabase.
  - UI shows an **honest** status: saved online ("Your enquiry has been saved..."), or if the DB save fails/migration hasn't run, tells the user clearly that WhatsApp is the delivery channel (with a clickable WhatsApp retry link). It never claims "saved" when the server failed.
- **Anti-spam & abuse controls:**
  - Honeypot field `website` (hidden from humans): filled submissions get a fake `{ ok: true }` and are discarded without touching the DB.
  - In-memory sliding-window rate limiting (`lib/security/rate-limit.ts`) per IP on public submission routes and admin login/uploads.
  - Server-side length limits, `cleanText`, email/phone validation, slug validation, and magic-byte file verification.
  - **Note for serverless deployments:** in-memory rate limits are per server instance. On a single VPS/container or `next start` server they are exact; on multi-region serverless platforms (e.g. Vercel serverless) limits apply per warm instance. If you expect heavy bot traffic on serverless, connect a shared store such as Upstash Redis later (optional enhancement).
- **Chatbot:**
  - Existing UI and rule-based engine (`lib/chatbot/engine.ts`) are preserved — answers work instantly in the browser even if logging is unavailable or offline.
  - Each user message + bot reply pair is logged best-effort to `POST /api/chatbot/log` with a per-browser session UUID. Logging failures never interrupt chat.
  - Admins review threads at `/admin/chatbot`.

---

## 11. SEO, Security Headers & Domain Configuration

- **Metadata:** Cormorant Garamond + DM Sans typography and ISHA color palette (`#FFFFFF`, `#C6A15B`, `#173B63`, `#252525`) preserved. Page-level `title` (via template `"%s | ISHA REALESTATE"`), `description`, `canonical`, and Open Graph tags set on public pages.
- **JSON-LD:** `RealEstateAgent` schema in `app/(site)/layout.tsx` (phone, email, Hyderabad/Telangana address, Instagram `sameAs`, slogan from settings) and `RealEstateListing` on `/properties/[slug]` for published listings. No fabricated reviews, ratings, awards, or statistics.
- **Sitemap & robots:**
  - `/sitemap.xml` includes all static public marketing pages plus published property slugs from Supabase (gracefully falls back to static URLs before migration is run).
  - `/robots.txt` disallows `/admin`, `/api/`, `/account`, `/reset-password`, `/auth/` and references the sitemap URL.
  - Admin pages and `/account` also carry explicit `robots: { index: false, follow: false }` metadata and `/admin` gets `X-Robots-Tag: noindex, nofollow` headers.
- **Security headers (`next.config.ts`):** `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, plus admin `no-store, private` caching headers.
- **Images:** local Pexels illustrative images remain labelled as illustrative (`public/images/ASSET-SOURCES.md`). No stock image is presented as a real listing photo — real listing photos come from the admin panel / `property_images` table.

**Before deploying to a custom domain:** set `NEXT_PUBLIC_SITE_URL=https://your-real-domain.com` in hosting env vars (and set the same domain in Supabase Auth Site URL / Redirect URLs). Otherwise canonicals, OG URLs, and `sitemap.xml` will use the fallback `https://isharealestate.in` from `lib/constants.ts`.

---

## 12. Owner-Only Tasks, Deployment Steps & Honest Verification Report

### A. Owner-only checklist (must be done by the Supabase / domain owner)

- [ ] **1. Run the SQL migration** (`supabase/migrations/20261229000000_isha_platform_setup.sql`) in Supabase Dashboard → SQL Editor.
- [ ] **2. Verify buckets** in Storage: `property-images` (public) and `seller-enquiry-images` (private), both 5 MB image-only.
- [ ] **3. Create the first admin user** in Authentication → Users (Auto Confirm enabled), then run the `INSERT INTO public.admin_users ...` SQL from Section 7 (or `supabase/README.md`).
- [ ] **4. Set Supabase Auth URL Configuration**: Site URL + Redirect URLs including `http://localhost:3000/auth/callback` and `https://<domain>/auth/callback`.
- [ ] **5. Configure custom SMTP** for reliable customer signup/password reset emails (recommended).
- [ ] **6. Decide on customer email confirmation** (Authentication → Providers → Email → "Confirm email"): leave enabled for production security, or disable only if you want instant sign-up without email verification.
- [ ] **7. Deploy the code yourself when ready** (nothing was committed, pushed, or deployed here). Add env vars `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_SITE_URL` in your host's dashboard.
- [ ] **8. Post-deployment live checks** (after running the SQL):
  1. Visit `/admin/login`, sign in with your admin account, and confirm you reach `/admin/dashboard`.
  2. Log in at `/login` with a **regular customer** account and confirm visiting `/admin/dashboard` redirects away and `/api/admin/properties` returns `403`.
  3. Add a test property as **Draft**, confirm it does not appear on `/lands` and `/properties/test-slug` returns 404; **Publish** it and confirm it appears on `/lands` and `/properties/[slug]` with uploaded images.
  4. Submit a public enquiry (or test on `/contact`) and confirm it appears in **Admin → Enquiries** (or Contact Messages) and that opening your Supabase REST `/rest/v1/enquiries?select=*` with only the anon key in a logged-out browser returns `401`/`403`.
  5. Test `/forgot-password` → open the emailed link → lands on `/reset-password` → set a new password → redirected to `/login?reset=success` → log in with the new password.

### B. Verification performed in this session (honest results)

- `npx tsc --noEmit` → **Passed** (0 errors). (Note: `npx next typegen` was run once first to clear stale generated route types from before pages were moved into `app/(site)/`; `npm run build` regenerates these automatically.)
- `npm run lint` (`eslint`) → **Passed** (0 errors, 0 warnings).
- `npm run build` (`next build`, Next.js 16.5.1 Turbopack) → **Passed** (compiled successfully, TypeScript passed, all 30 static pages generated, no warnings).
- **Production smoke tests** (`next start` on port 3100, **83/83 checks passed, 0 failed**; server console had zero runtime errors):
  - All 16 public/auth/SEO routes (`/`, `/buy-land`, `/sell-land`, `/lands`, `/properties`, `/services`, `/about`, `/contact`, `/privacy-policy`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/robots.txt`, `/sitemap.xml`, `/admin/login`) returned **200**.
  - Missing/unpublished property slug returned **404**.
  - Legacy URLs redirected correctly.
  - Unauthenticated requests to all 9 admin pages and `/admin` redirected to `/admin/login`; `/account` redirected to `/login`.
  - `/admin/login` HTML contained **no** forgot-password, register, or reset-password links or text.
  - `/admin/register`, `/admin/forgot-password`, `/admin/reset-password` returned **404**.
  - All 13 unauthenticated admin API mutation/read attempts (properties CRUD, images, upload, enquiries PATCH/DELETE/signed-urls, contact, site visits, settings, chatbot) returned **401** (or proxy-blocked before reaching handlers).
  - Admin login API with invalid credentials returned **401**.
  - Invalid public POST bodies to `/api/enquiries`, `/api/contact`, `/api/site-visits`, `/api/chatbot/log` returned **400**; honeypot `website` on `/api/enquiries` returned **200 `{ ok: true }`** without DB writes.
  - SEO checks passed: home canonical + `RealEstateAgent` JSON-LD + tagline + correct brand email (no old email), `/properties` `#clear-title-guidance` anchor and `/lands` link, Instagram link on `/contact`, robots `/admin` disallow, sitemap routes, `X-Robots-Tag: noindex` on `/admin/login`.

### C. What could NOT be verified locally (and why)

- **Authenticated admin CRUD, live image upload/delete, enquiry status saves, and signed URLs against the real database:** not yet testable because (a) the SQL migration has not yet been run on the live Supabase project, and (b) no admin user has been provisioned in `admin_users` (and no `service_role` key or database password is available or requested). The code compiles, routes respond correctly to unauthenticated requests, RLS policies are defined in the migration, and all API/UI contracts were cross-checked.
- **Real customer email delivery (confirmation & password reset emails):** depends on the owner's Supabase Auth URL Configuration and SMTP settings (Section 9). Password reset logic and redirect routes are implemented and `/reset-password` renders correctly, but end-to-end email receipt must be verified by the owner after configuring Supabase Auth.
