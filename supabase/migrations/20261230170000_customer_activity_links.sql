BEGIN;

ALTER TABLE public.enquiries
ADD COLUMN IF NOT EXISTS customer_id uuid
REFERENCES public.customer_profiles(id) ON DELETE SET NULL;

ALTER TABLE public.site_visit_requests
ADD COLUMN IF NOT EXISTS customer_id uuid
REFERENCES public.customer_profiles(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_enquiries_customer_id
ON public.enquiries(customer_id);

CREATE INDEX IF NOT EXISTS idx_site_visits_customer_id
ON public.site_visit_requests(customer_id);

COMMIT;
