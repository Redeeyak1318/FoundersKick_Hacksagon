CREATE TABLE IF NOT EXISTS public.startups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  tagline TEXT,
  description TEXT,
  problem TEXT,
  stage TEXT,
  role TEXT,
  reason TEXT,
  market TEXT,
  solution TEXT,
  is_public_solution BOOLEAN DEFAULT true,
  location_state TEXT,
  location_district TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  contact_instagram TEXT,
  contact_linkedin TEXT,
  contact_facebook TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS startups_owner_id_idx ON public.startups(owner_id);

ALTER TABLE public.startups ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Startups are readable by authenticated users"
  ON public.startups FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can create their own startups"
  ON public.startups FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Owners can update their startups"
  ON public.startups FOR UPDATE TO authenticated
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Owners can delete their startups"
  ON public.startups FOR DELETE TO authenticated
  USING (auth.uid() = owner_id);
