# ISHA REALESTATE — Supabase Setup Guide

This guide is for the **site owner** to connect the ISHA REALESTATE Next.js app to Supabase. Everything below can be done from the Supabase Dashboard in a web browser. No `service_role` secret key is required or used by this application.

---

## 1. What is already configured locally

The root `.env.local` file on this machine already contains the Supabase project URL and public anon key:

```env
NEXT_PUBLIC_SUPABASE_URL=<your-project-url>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-or-publishable-key>
```

- `.env.local` is git-ignored. When deploying (Vercel, Netlify, VPS, etc.), add these two variables in your hosting provider's environment settings.
- Optionally set `NEXT_PUBLIC_SITE_URL` (for example `https://yourdomain.com`) so canonical URLs, Open Graph tags, JSON-LD, and `sitemap.xml` use your production domain. Without it, `lib/constants.ts` falls back to `https://isharealestate.in`.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` is also accepted as an alternative to `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- Never add `SUPABASE_SERVICE_ROLE_KEY` to client code or `.env.local`. The app deliberately uses session-bound clients and Row Level Security (RLS).

---

## 2. Run the database migration (REQUIRED — owner-only step)

The application code is ready, but new database tables and storage buckets are **not created until you run the SQL below in your Supabase project**.

1. Open [Supabase Dashboard](https://supabase.com/dashboard) → select your project.
2. In the left sidebar, open **SQL Editor**.
3. Click **New query** (or `+`).
4. Open the file `supabase/migrations/20261229000000_isha_platform_setup.sql` on your computer, copy its **entire contents**, and paste it into the SQL Editor.
5. Click **Run**.
6. Confirm the success message (`Success. No rows returned`). Because the script wraps everything in `BEGIN; ... COMMIT;`, a failure rolls back cleanly.

### Is this safe for my existing `public.enquiries` data?

Yes.

- It **never** runs `DROP TABLE`, `TRUNCATE`, or `DELETE` on `public.enquiries`.
- If `public.enquiries` already exists, it only runs:
  - `ADD COLUMN IF NOT EXISTS` for optional columns `email`, `admin_notes`, `attachments`, and `updated_at` (existing columns and rows are untouched).
  - `ENABLE ROW LEVEL SECURITY` and safe policies.
  - `REVOKE ALL ON public.enquiries FROM anon` followed by `GRANT INSERT ON public.enquiries TO anon` — so the public can **submit** enquiries and **never read, update, or delete** them.
- If `public.enquiries` does not exist at all, it creates a fresh table with the standard ISHA columns.
- The script is **idempotent**: you can re-run the whole file safely after future updates.

---

## 3. Verify tables and storage buckets

### 3a. Tables

After running the SQL, open **Table Editor** in Supabase. You should see:

| Table | Public (anonymous) access | Admin access |
| --- | --- | --- |
| `properties` | Read `published` rows only | Full CRUD (`draft` and `published`) |
| `property_images` | Read images of `published` properties only | Full CRUD and reorder |
| `enquiries` | **INSERT only** (no SELECT) | SELECT, UPDATE, DELETE |
| `contact_messages` | **INSERT only** (no SELECT) | SELECT, UPDATE, DELETE |
| `site_visit_requests` | **INSERT only** (no SELECT) | SELECT, UPDATE, DELETE |
| `chatbot_conversations` | **INSERT only** | SELECT, DELETE |
| `chatbot_messages` | **INSERT only** | SELECT (DELETE via parent cascade) |
| `admin_users` | None | Admins manage; users can read their own row |
| `site_settings` | None (read only via `public_site_settings` view) | Full read/write |
| `public_site_settings` (view) | SELECT of public business fields only | SELECT |

### 3b. Storage buckets

The SQL also creates two buckets and their storage RLS policies automatically. Open **Storage** in Supabase to confirm:

1. **`property-images`** — **Public** bucket, max size 5 MB, allowed MIME types JPEG, PNG, WEBP, AVIF.
   - Anyone can view images.
   - Only authenticated users in `admin_users` (`is_active = true`) can upload, overwrite, or delete objects.
2. **`seller-enquiry-images`** — **Private** bucket, max size 5 MB, same image MIME types.
   - Public visitors can **upload** files only inside the `sellers/` folder path (`sellers/...`).
   - Public visitors **cannot list or download** files.
   - Admins view photos via 1-hour signed URLs generated server-side (`POST /api/admin/enquiries/signed-urls`) and can delete them.

**Manual fallback (only needed if Storage buckets were not created):**
If your database role could not write to `storage.buckets`, create both buckets manually in **Dashboard → Storage → New bucket** with the exact names, visibility, size limit, and MIME types above. Policies are created by re-running the SQL file (or via **Storage → Policies**).

---

## 4. Create the first administrator (owner-only step)

There is **no public admin sign-up page** and no admin password-reset flow. Admins are provisioned manually by the project owner.

1. In Supabase Dashboard, go to **Authentication → Users**.
2. Click **Add user** → **Create new user**.
3. Enter the admin's email (e.g. `isharealestateofficial@gmail.com` or a dedicated owner email) and a strong password (12+ characters recommended).
4. Make sure **Auto Confirm User** is enabled, then click **Create user**.
5. Open **SQL Editor → New query** and run:

```sql
INSERT INTO public.admin_users (user_id, email, is_active)
SELECT id, email, true
FROM auth.users
WHERE lower(email) = lower('REPLACE-WITH-ADMIN-EMAIL@example.com')
ON CONFLICT (user_id)
DO UPDATE SET is_active = true, email = EXCLUDED.email;
```

Replace `REPLACE-WITH-ADMIN-EMAIL@example.com` with the exact email used in step 3.

Now sign in at **`/admin/login`** (for local testing: `http://localhost:3000/admin/login`).

### Adding or revoking additional admins

- **Add another admin:** create their user in **Authentication → Users** (auto-confirmed) and run the same `INSERT ... ON CONFLICT` statement for their email.
- **Temporarily disable an admin:** run `UPDATE public.admin_users SET is_active = false WHERE email = 'person@example.com';` (or toggle in Table Editor). Disabled rows fail `public.is_admin()` immediately.
- **Remove an admin:** delete their row from `public.admin_users` (and optionally delete the user in Authentication).

Admin authorization never relies on user-editable `user_metadata`. Both the database (`public.is_admin()`) and the server (`lib/auth/admin.ts`) verify `supabase.auth.getUser()` **plus** an active row in `public.admin_users`.

---

## 5. Configure Auth URLs for customer login & password recovery

Customer login, registration, and password reset use Supabase Auth at `/login`, `/register`, `/forgot-password`, and `/reset-password`. Password recovery redirects through `/auth/callback`.

1. Go to **Authentication → URL Configuration** (called **Redirect URLs** / **Site URL** in the Supabase dashboard).
2. Set **Site URL** to your production domain, e.g. `https://yourdomain.com` (use `http://localhost:3000` while developing locally).
3. Under **Redirect URLs**, add **all** of these (add each on its own line and save):
   - `http://localhost:3000/auth/callback`
   - `http://localhost:3000/**`
   - `https://yourdomain.com/auth/callback`
   - `https://yourdomain.com/**` (replace `yourdomain.com` with your exact domain; if you use Vercel preview URLs, also add `https://*.vercel.app/auth/callback` temporarily).

Without the exact `/auth/callback` redirect URL in the allowlist, Supabase will reject password-recovery and email-confirmation links.

### Email delivery note (SMTP)

Supabase's default built-in email sender has strict rate limits and is meant for testing only. Before going live for real customers:

- Open **Authentication → Emails / SMTP Settings** (or **Project Settings → Auth → SMTP Settings**) and configure a custom SMTP provider (Resend, SendGrid, Amazon SES, Postmark, or your Gmail workspace SMTP with an app password).
- Verify that password reset and sign-up confirmation emails arrive from your chosen sender.

---

## 6. Post-setup verification checklist (in SQL Editor)

Run these checks as needed:

```sql
-- 1. Confirm your admin allowlist entry exists and is active
SELECT user_id, email, is_active FROM public.admin_users;

-- 2. Confirm RLS is enabled on all sensitive tables
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN (
    'properties', 'property_images', 'enquiries',
    'contact_messages', 'site_visit_requests',
    'chatbot_conversations', 'chatbot_messages',
    'admin_users', 'site_settings'
  );

-- 3. Confirm anon has INSERT (and not SELECT) on public.enquiries
SELECT grantee, privilege_type
FROM information_schema.role_table_grants
WHERE table_schema = 'public'
  AND table_name = 'enquiries'
  AND grantee IN ('anon', 'authenticated')
ORDER BY grantee, privilege_type;

-- 4. Confirm both storage buckets exist with correct visibility
SELECT id, public, file_size_limit FROM storage.buckets
WHERE id IN ('property-images', 'seller-enquiry-images');
```

Expected results:
- Query 2: `rowsecurity = true` for every listed table.
- Query 3: `anon` appears **only** with `INSERT` (`SELECT`, `UPDATE`, `DELETE` only for `authenticated`, gated by `is_admin()` RLS policies).
- Query 4: `property-images` has `public = true`; `seller-enquiry-images` has `public = false`.

You can also confirm from your own terminal (replace placeholders with your project URL and anon key; both are public values) that anonymous callers cannot read enquiries:

```bash
curl -i "<SUPABASE_URL>/rest/v1/enquiries?select=id" -H "apikey: <ANON_KEY>"
```

Expected: HTTP `401` or `403` with a permission-denied error — never a list of enquiry rows.
