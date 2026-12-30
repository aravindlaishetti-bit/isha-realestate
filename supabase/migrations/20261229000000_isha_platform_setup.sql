-- ============================================================================
-- ISHA REALESTATE — Complete Platform Setup (Non-Destructive, Idempotent)
-- ============================================================================
-- HOW TO RUN:
--   1. Open your Supabase Dashboard → SQL Editor → New query.
--   2. Paste this ENTIRE file and click "Run".
--   3. You can re-run it safely: it uses CREATE TABLE IF NOT EXISTS,
--      ADD COLUMN IF NOT EXISTS, CREATE OR REPLACE FUNCTION, and only drops
--      policies that belong to this script (never user-created policies).
--
-- IMPORTANT FOR public.enquiries:
--   - This script NEVER drops, recreates, truncates, or overwrites public.enquiries.
--   - It only ADDS optional columns (email, admin_notes, attachments, updated_at)
--     if missing, enables RLS (keeps existing policies intact), grants INSERT to
--     the public role so enquiries can be submitted, and adds admin-only
--     SELECT/UPDATE/DELETE policies (public SELECT is intentionally NOT granted).
-- ============================================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------------------------------------------------------------------------
-- 1. Shared updated_at trigger function
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ---------------------------------------------------------------------------
-- 2. Admin allowlist + is_admin() security-definer helper
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = auth.uid()
      AND is_active = true
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated, service_role;

GRANT SELECT ON public.admin_users TO authenticated;

DROP POLICY IF EXISTS "admin_users_select_own_or_admin" ON public.admin_users;
CREATE POLICY "admin_users_select_own_or_admin"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "admin_users_admin_manage" ON public.admin_users;
CREATE POLICY "admin_users_admin_manage"
  ON public.admin_users
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP TRIGGER IF EXISTS trg_admin_users_updated_at ON public.admin_users;
CREATE TRIGGER trg_admin_users_updated_at
  BEFORE UPDATE ON public.admin_users
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 3. Properties + Property Images
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.properties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text NOT NULL DEFAULT '',
  location text NOT NULL,
  address text,
  price numeric(14, 2),
  land_size text,
  land_type text NOT NULL DEFAULT 'Open Land',
  availability_status text NOT NULL DEFAULT 'available'
    CHECK (availability_status IN ('available', 'coming-soon', 'sold')),
  publication_status text NOT NULL DEFAULT 'draft'
    CHECK (publication_status IN ('draft', 'published')),
  featured boolean NOT NULL DEFAULT false,
  highlights text[] NOT NULL DEFAULT '{}'::text[],
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_properties_publication_status
  ON public.properties (publication_status);
CREATE INDEX IF NOT EXISTS idx_properties_availability_status
  ON public.properties (availability_status);
CREATE INDEX IF NOT EXISTS idx_properties_featured
  ON public.properties (featured);
CREATE INDEX IF NOT EXISTS idx_properties_location
  ON public.properties (location);
CREATE INDEX IF NOT EXISTS idx_properties_land_type
  ON public.properties (land_type);
CREATE INDEX IF NOT EXISTS idx_properties_created_at
  ON public.properties (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_properties_price
  ON public.properties (price);

DROP TRIGGER IF EXISTS trg_properties_updated_at ON public.properties;
CREATE TRIGGER trg_properties_updated_at
  BEFORE UPDATE ON public.properties
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.properties TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.properties TO authenticated;

DROP POLICY IF EXISTS "properties_select_published_or_admin" ON public.properties;
CREATE POLICY "properties_select_published_or_admin"
  ON public.properties
  FOR SELECT
  TO anon, authenticated
  USING (publication_status = 'published' OR public.is_admin());

DROP POLICY IF EXISTS "properties_admin_insert" ON public.properties;
CREATE POLICY "properties_admin_insert"
  ON public.properties
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "properties_admin_update" ON public.properties;
CREATE POLICY "properties_admin_update"
  ON public.properties
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "properties_admin_delete" ON public.properties;
CREATE POLICY "properties_admin_delete"
  ON public.properties
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

CREATE TABLE IF NOT EXISTS public.property_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  storage_path text,
  alt_text text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_property_images_property_id
  ON public.property_images (property_id, sort_order);

ALTER TABLE public.property_images ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.property_images TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.property_images TO authenticated;

DROP POLICY IF EXISTS "property_images_select_published_or_admin" ON public.property_images;
CREATE POLICY "property_images_select_published_or_admin"
  ON public.property_images
  FOR SELECT
  TO anon, authenticated
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = property_id AND p.publication_status = 'published'
    )
  );

DROP POLICY IF EXISTS "property_images_admin_insert" ON public.property_images;
CREATE POLICY "property_images_admin_insert"
  ON public.property_images
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "property_images_admin_update" ON public.property_images;
CREATE POLICY "property_images_admin_update"
  ON public.property_images
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "property_images_admin_delete" ON public.property_images;
CREATE POLICY "property_images_admin_delete"
  ON public.property_images
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ---------------------------------------------------------------------------
-- 4. PRESERVE public.enquiries — additive columns & safe policies only
-- ---------------------------------------------------------------------------
DO $$
BEGIN
  IF to_regclass('public.enquiries') IS NOT NULL THEN
    ALTER TABLE public.enquiries ADD COLUMN IF NOT EXISTS email text;
    ALTER TABLE public.enquiries ADD COLUMN IF NOT EXISTS admin_notes text;
    ALTER TABLE public.enquiries ADD COLUMN IF NOT EXISTS attachments text[];
    ALTER TABLE public.enquiries ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();
    ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
  ELSE
    -- Fallback only if the table truly does not exist (never touches an existing table).
    CREATE TABLE public.enquiries (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      intent text NOT NULL DEFAULT 'buy',
      name text NOT NULL,
      phone text NOT NULL,
      email text,
      location text NOT NULL,
      land_type text,
      size text,
      budget text,
      message text,
      status text NOT NULL DEFAULT 'new',
      admin_notes text,
      attachments text[],
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
    ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
  END IF;
END $$;

-- Public can INSERT enquiries but can NEVER read them.
REVOKE ALL ON public.enquiries FROM anon;
GRANT INSERT ON public.enquiries TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.enquiries TO authenticated;

DROP POLICY IF EXISTS "enquiries_public_insert" ON public.enquiries;
CREATE POLICY "enquiries_public_insert"
  ON public.enquiries
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    intent IN ('buy', 'sell')
    AND (status IS NULL OR lower(status) = 'new')
  );

DROP POLICY IF EXISTS "enquiries_admin_select" ON public.enquiries;
CREATE POLICY "enquiries_admin_select"
  ON public.enquiries
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "enquiries_admin_update" ON public.enquiries;
CREATE POLICY "enquiries_admin_update"
  ON public.enquiries
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "enquiries_admin_delete" ON public.enquiries;
CREATE POLICY "enquiries_admin_delete"
  ON public.enquiries
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ---------------------------------------------------------------------------
-- 5. Contact Messages
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text,
  phone text,
  subject text,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'new',
  admin_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at
  ON public.contact_messages (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_contact_messages_status
  ON public.contact_messages (status);

DROP TRIGGER IF EXISTS trg_contact_messages_updated_at ON public.contact_messages;
CREATE TRIGGER trg_contact_messages_updated_at
  BEFORE UPDATE ON public.contact_messages
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.contact_messages FROM anon;
GRANT INSERT ON public.contact_messages TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.contact_messages TO authenticated;

DROP POLICY IF EXISTS "contact_messages_public_insert" ON public.contact_messages;
CREATE POLICY "contact_messages_public_insert"
  ON public.contact_messages
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (lower(status) = 'new');

DROP POLICY IF EXISTS "contact_messages_admin_select" ON public.contact_messages;
CREATE POLICY "contact_messages_admin_select"
  ON public.contact_messages
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "contact_messages_admin_update" ON public.contact_messages;
CREATE POLICY "contact_messages_admin_update"
  ON public.contact_messages
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "contact_messages_admin_delete" ON public.contact_messages;
CREATE POLICY "contact_messages_admin_delete"
  ON public.contact_messages
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ---------------------------------------------------------------------------
-- 6. Site Visit Requests
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.site_visit_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL,
  phone text NOT NULL,
  email text,
  property text,
  preferred_date date,
  preferred_time text,
  message text,
  status text NOT NULL DEFAULT 'new',
  admin_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_site_visit_requests_created_at
  ON public.site_visit_requests (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_site_visit_requests_status
  ON public.site_visit_requests (status);

DROP TRIGGER IF EXISTS trg_site_visit_requests_updated_at ON public.site_visit_requests;
CREATE TRIGGER trg_site_visit_requests_updated_at
  BEFORE UPDATE ON public.site_visit_requests
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.site_visit_requests ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.site_visit_requests FROM anon;
GRANT INSERT ON public.site_visit_requests TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.site_visit_requests TO authenticated;

DROP POLICY IF EXISTS "site_visit_requests_public_insert" ON public.site_visit_requests;
CREATE POLICY "site_visit_requests_public_insert"
  ON public.site_visit_requests
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (lower(status) = 'new');

DROP POLICY IF EXISTS "site_visit_requests_admin_select" ON public.site_visit_requests;
CREATE POLICY "site_visit_requests_admin_select"
  ON public.site_visit_requests
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "site_visit_requests_admin_update" ON public.site_visit_requests;
CREATE POLICY "site_visit_requests_admin_update"
  ON public.site_visit_requests
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "site_visit_requests_admin_delete" ON public.site_visit_requests;
CREATE POLICY "site_visit_requests_admin_delete"
  ON public.site_visit_requests
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ---------------------------------------------------------------------------
-- 7. Chatbot Conversations & Messages (write-only for public, admin-only read)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.chatbot_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text NOT NULL UNIQUE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  visitor_label text,
  last_message_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_chatbot_conversations_last_message_at
  ON public.chatbot_conversations (last_message_at DESC);

ALTER TABLE public.chatbot_conversations ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.chatbot_conversations FROM anon;
GRANT INSERT ON public.chatbot_conversations TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.chatbot_conversations TO authenticated;

DROP POLICY IF EXISTS "chatbot_conversations_public_insert" ON public.chatbot_conversations;
CREATE POLICY "chatbot_conversations_public_insert"
  ON public.chatbot_conversations
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "chatbot_conversations_admin_select" ON public.chatbot_conversations;
CREATE POLICY "chatbot_conversations_admin_select"
  ON public.chatbot_conversations
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "chatbot_conversations_admin_update" ON public.chatbot_conversations;
CREATE POLICY "chatbot_conversations_admin_update"
  ON public.chatbot_conversations
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "chatbot_conversations_admin_delete" ON public.chatbot_conversations;
CREATE POLICY "chatbot_conversations_admin_delete"
  ON public.chatbot_conversations
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

CREATE TABLE IF NOT EXISTS public.chatbot_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.chatbot_conversations(id) ON DELETE CASCADE,
  sender text NOT NULL CHECK (sender IN ('user', 'bot')),
  content text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_chatbot_messages_conversation_id
  ON public.chatbot_messages (conversation_id, created_at);

ALTER TABLE public.chatbot_messages ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.chatbot_messages FROM anon;
GRANT INSERT ON public.chatbot_messages TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.chatbot_messages TO authenticated;

DROP POLICY IF EXISTS "chatbot_messages_public_insert" ON public.chatbot_messages;
CREATE POLICY "chatbot_messages_public_insert"
  ON public.chatbot_messages
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (sender IN ('user', 'bot') AND char_length(content) <= 4000);

DROP POLICY IF EXISTS "chatbot_messages_admin_select" ON public.chatbot_messages;
CREATE POLICY "chatbot_messages_admin_select"
  ON public.chatbot_messages
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "chatbot_messages_admin_delete" ON public.chatbot_messages;
CREATE POLICY "chatbot_messages_admin_delete"
  ON public.chatbot_messages
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

CREATE OR REPLACE FUNCTION public.touch_chatbot_conversation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.chatbot_conversations
  SET last_message_at = now()
  WHERE id = NEW.conversation_id;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_chatbot_messages_touch ON public.chatbot_messages;
CREATE TRIGGER trg_chatbot_messages_touch
  AFTER INSERT ON public.chatbot_messages
  FOR EACH ROW EXECUTE FUNCTION public.touch_chatbot_conversation();

-- ---------------------------------------------------------------------------
-- 8. Site Settings (ADMIN-ONLY — never publicly readable)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.site_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  business_phone text,
  whatsapp_number text,
  business_email text,
  instagram_url text,
  tagline text,
  location_text text,
  notification_email text,
  private_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Intentionally NO grants or SELECT policy for anon. Only authenticated admins.
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_settings TO authenticated;

DROP POLICY IF EXISTS "site_settings_admin_all" ON public.site_settings;
CREATE POLICY "site_settings_admin_all"
  ON public.site_settings
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP TRIGGER IF EXISTS trg_site_settings_updated_at ON public.site_settings;
CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.site_settings (
  id, business_phone, whatsapp_number, business_email,
  instagram_url, tagline, location_text
) VALUES (
  1,
  '9991117748',
  '919991117748',
  'isharealestateofficial@gmail.com',
  'https://www.instagram.com/isha_realestate_official/',
  'Explore Properties. Find Your Place.',
  'Hyderabad, Telangana'
)
ON CONFLICT (id) DO NOTHING;

-- Safe public projection view: exposes ONLY public business contact fields.
-- Private fields (notification_email, private_notes) are NEVER in this view,
-- and the base site_settings table grants no access to anon.
CREATE OR REPLACE VIEW public.public_site_settings
WITH (security_barrier = true)
AS
SELECT
  id,
  business_phone,
  whatsapp_number,
  business_email,
  instagram_url,
  tagline,
  location_text,
  updated_at
FROM public.site_settings
WHERE id = 1;

REVOKE ALL ON public.public_site_settings FROM PUBLIC;
GRANT SELECT ON public.public_site_settings TO anon, authenticated;

-- ---------------------------------------------------------------------------
-- 9. Storage Buckets & Storage RLS Policies
-- ---------------------------------------------------------------------------
-- Public bucket for published property images (5 MB max, images only).
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'property-images',
  'property-images',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
ON CONFLICT (id) DO UPDATE
SET public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Private bucket for seller enquiry photos (only admins can read signed URLs).
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'seller-enquiry-images',
  'seller-enquiry-images',
  false,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
ON CONFLICT (id) DO UPDATE
SET public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

-- property-images storage policies
DROP POLICY IF EXISTS "isha_property_images_public_select" ON storage.objects;
CREATE POLICY "isha_property_images_public_select"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'property-images');

DROP POLICY IF EXISTS "isha_property_images_admin_insert" ON storage.objects;
CREATE POLICY "isha_property_images_admin_insert"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'property-images' AND public.is_admin());

DROP POLICY IF EXISTS "isha_property_images_admin_update" ON storage.objects;
CREATE POLICY "isha_property_images_admin_update"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'property-images' AND public.is_admin())
  WITH CHECK (bucket_id = 'property-images' AND public.is_admin());

DROP POLICY IF EXISTS "isha_property_images_admin_delete" ON storage.objects;
CREATE POLICY "isha_property_images_admin_delete"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'property-images' AND public.is_admin());

-- seller-enquiry-images storage policies (public INSERT into sellers/ prefix only)
DROP POLICY IF EXISTS "isha_seller_images_public_insert" ON storage.objects;
CREATE POLICY "isha_seller_images_public_insert"
  ON storage.objects
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (bucket_id = 'seller-enquiry-images' AND name LIKE 'sellers/%');

DROP POLICY IF EXISTS "isha_seller_images_admin_select" ON storage.objects;
CREATE POLICY "isha_seller_images_admin_select"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (bucket_id = 'seller-enquiry-images' AND public.is_admin());

DROP POLICY IF EXISTS "isha_seller_images_admin_delete" ON storage.objects;
CREATE POLICY "isha_seller_images_admin_delete"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'seller-enquiry-images' AND public.is_admin());

COMMIT;

-- ============================================================================
-- AFTER RUNNING THIS SCRIPT: PROVISION YOUR FIRST ADMIN (run separately)
-- ============================================================================
-- Replace the email below with the email of the Supabase Auth user you created
-- in Authentication → Users (or via /register — then delete that user's public
-- access? No: any user can register as a customer, only emails you explicitly
-- insert into admin_users below can ever become admins).
--
-- INSERT INTO public.admin_users (user_id, email, is_active)
-- SELECT id, email, true
-- FROM auth.users
-- WHERE email = 'YOUR_ADMIN_EMAIL@example.com'
-- ON CONFLICT (user_id) DO UPDATE SET is_active = true, email = EXCLUDED.email;
-- ============================================================================
