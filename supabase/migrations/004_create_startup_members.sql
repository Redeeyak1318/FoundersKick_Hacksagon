CREATE TABLE IF NOT EXISTS public.startup_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  startup_id UUID NOT NULL REFERENCES public.startups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'cofounder',
  joined_at TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT unique_membership UNIQUE (startup_id, user_id)
);

CREATE INDEX IF NOT EXISTS startup_members_startup_id_idx ON public.startup_members(startup_id);
CREATE INDEX IF NOT EXISTS startup_members_user_id_idx ON public.startup_members(user_id);

ALTER TABLE public.startup_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members are readable by authenticated users"
  ON public.startup_members FOR SELECT TO authenticated USING (true);

CREATE POLICY "Startup owners can add members"
  ON public.startup_members FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.startups WHERE id = startup_id AND owner_id = auth.uid())
    OR auth.uid() = user_id
  );

CREATE POLICY "Startup owners can remove members"
  ON public.startup_members FOR DELETE TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.startups WHERE id = startup_id AND owner_id = auth.uid())
  );
