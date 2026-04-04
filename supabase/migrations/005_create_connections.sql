CREATE TABLE IF NOT EXISTS public.connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  addressee_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'ACCEPTED', 'REJECTED')),
  created_at TIMESTAMPTZ DEFAULT now(),
  connected_at TIMESTAMPTZ,
  CONSTRAINT unique_connection UNIQUE (requester_id, addressee_id),
  CONSTRAINT no_self_connection CHECK (requester_id != addressee_id)
);

CREATE INDEX IF NOT EXISTS connections_requester_id_idx ON public.connections(requester_id);
CREATE INDEX IF NOT EXISTS connections_addressee_id_idx ON public.connections(addressee_id);
CREATE INDEX IF NOT EXISTS connections_status_idx ON public.connections(status);

ALTER TABLE public.connections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own connections"
  ON public.connections FOR SELECT TO authenticated
  USING (auth.uid() = requester_id OR auth.uid() = addressee_id);

CREATE POLICY "Users can send connection requests"
  ON public.connections FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = requester_id AND requester_id != addressee_id);

CREATE POLICY "Addressees can update connection status"
  ON public.connections FOR UPDATE TO authenticated
  USING (auth.uid() = addressee_id)
  WITH CHECK (auth.uid() = addressee_id);

CREATE POLICY "Requesters can delete pending connections"
  ON public.connections FOR DELETE TO authenticated
  USING (auth.uid() = requester_id AND status = 'PENDING');
