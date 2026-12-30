BEGIN;

CREATE TABLE IF NOT EXISTS public.customer_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  phone text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT customer_profiles_name_length CHECK (
    char_length(full_name) BETWEEN 2 AND 120
  ),
  CONSTRAINT customer_profiles_phone_length CHECK (
    char_length(phone) BETWEEN 10 AND 15
  )
);

ALTER TABLE public.customer_profiles ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.customer_profiles FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.register_customer(
  p_full_name text,
  p_phone text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  clean_name text;
  clean_phone text;
BEGIN
  clean_name := btrim(regexp_replace(p_full_name, '\s+', ' ', 'g'));
  clean_phone := regexp_replace(p_phone, '[^0-9]', '', 'g');

  IF char_length(clean_name) < 2 OR char_length(clean_name) > 120
     OR clean_phone !~ '^[0-9]{10,15}$' THEN
    RETURN false;
  END IF;

  INSERT INTO public.customer_profiles (full_name, phone)
  VALUES (clean_name, clean_phone)
  ON CONFLICT (phone) DO NOTHING;

  RETURN FOUND;
END;
$$;

CREATE OR REPLACE FUNCTION public.lookup_customer(
  p_full_name text,
  p_phone text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  result jsonb;
  clean_name text;
  clean_phone text;
BEGIN
  clean_name := lower(btrim(regexp_replace(p_full_name, '\s+', ' ', 'g')));
  clean_phone := regexp_replace(p_phone, '[^0-9]', '', 'g');

  SELECT jsonb_build_object(
    'id', id,
    'full_name', full_name,
    'phone', phone
  )
  INTO result
  FROM public.customer_profiles
  WHERE lower(full_name) = clean_name
    AND phone = clean_phone
  LIMIT 1;

  RETURN result;
END;
$$;

REVOKE ALL ON FUNCTION public.register_customer(text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.lookup_customer(text, text) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.register_customer(text, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lookup_customer(text, text) TO anon, authenticated;

COMMIT;
