CREATE TABLE IF NOT EXISTS public.invites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  startup_id UUID NOT NULL REFERENCES public.startups(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'cofounder',
  type TEXT NOT NULL DEFAULT 'join_request' CHECK (type IN ('join_request', 'invite')),
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'ACCEPTED', 'REJECTED')),
  created_at TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT unique_pending_invite UNIQUE (startup_id, sender_id, receiver_id)
);

CREATE INDEX IF NOT EXISTS invites_sender_id_idx ON public.invites(sender_id);
CREATE INDEX IF NOT EXISTS invites_receiver_id_idx ON public.invites(receiver_id);
CREATE INDEX IF NOT EXISTS invites_startup_id_idx ON public.invites(startup_id);
CREATE INDEX IF NOT EXISTS invites_status_idx ON public.invites(status);

ALTER TABLE public.invites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their sent invites"
  ON public.invites FOR SELECT TO authenticated
  USING (auth.uid() = sender_id);

CREATE POLICY "Users can view their received invites"
  ON public.invites FOR SELECT TO authenticated
  USING (auth.uid() = receiver_id);

CREATE POLICY "Users can send invites as themselves"
  ON public.invites FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = sender_id AND sender_id != receiver_id);

CREATE POLICY "Receivers can update invite status"
  ON public.invites FOR UPDATE TO authenticated
  USING (auth.uid() = receiver_id)
  WITH CHECK (auth.uid() = receiver_id);

CREATE POLICY "Senders can cancel their pending invites"
  ON public.invites FOR DELETE TO authenticated
  USING (auth.uid() = sender_id AND status = 'PENDING');
