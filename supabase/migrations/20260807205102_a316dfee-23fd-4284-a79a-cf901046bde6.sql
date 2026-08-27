-- ============ work_packs ============
CREATE TABLE public.work_packs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID NOT NULL UNIQUE,
  client_id UUID NOT NULL,
  developer_id UUID,
  title TEXT NOT NULL DEFAULT 'Summon Session Work Pack',
  scope TEXT NOT NULL DEFAULT '',
  budget_cents INTEGER NOT NULL DEFAULT 0,
  acceptance_criteria TEXT NOT NULL DEFAULT '',
  nda_text TEXT NOT NULL DEFAULT '',
  ip_assignment_text TEXT NOT NULL DEFAULT '',
  terms_hash TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE ON public.work_packs TO authenticated;
GRANT ALL ON public.work_packs TO service_role;
ALTER TABLE public.work_packs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Participants can view their work pack"
  ON public.work_packs FOR SELECT TO authenticated
  USING (auth.uid() = client_id OR auth.uid() = developer_id);

CREATE POLICY "Clients can create their work pack"
  ON public.work_packs FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = client_id);

CREATE POLICY "Participants can update their work pack"
  ON public.work_packs FOR UPDATE TO authenticated
  USING (auth.uid() = client_id OR auth.uid() = developer_id)
  WITH CHECK (auth.uid() = client_id OR auth.uid() = developer_id);

-- ============ work_pack_acceptances ============
CREATE TABLE public.work_pack_acceptances (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  work_pack_id UUID NOT NULL REFERENCES public.work_packs(id) ON DELETE CASCADE,
  party_id UUID NOT NULL,
  party_role TEXT NOT NULL,
  terms_hash TEXT NOT NULL,
  accepted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (work_pack_id, party_id)
);

GRANT SELECT, INSERT ON public.work_pack_acceptances TO authenticated;
GRANT ALL ON public.work_pack_acceptances TO service_role;
ALTER TABLE public.work_pack_acceptances ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Participants can view acceptances"
  ON public.work_pack_acceptances FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.work_packs wp
    WHERE wp.id = work_pack_id
      AND (auth.uid() = wp.client_id OR auth.uid() = wp.developer_id)
  ));

CREATE POLICY "Parties can record their own acceptance"
  ON public.work_pack_acceptances FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = party_id
    AND EXISTS (
      SELECT 1 FROM public.work_packs wp
      WHERE wp.id = work_pack_id
        AND (auth.uid() = wp.client_id OR auth.uid() = wp.developer_id)
    )
  );

-- ============ audit_events (append-only) ============
CREATE TABLE public.audit_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID NOT NULL,
  work_pack_id UUID REFERENCES public.work_packs(id) ON DELETE CASCADE,
  seq INTEGER NOT NULL,
  actor_id UUID,
  actor_role TEXT NOT NULL DEFAULT 'system',
  event_type TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  prev_hash TEXT NOT NULL,
  event_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (session_id, seq)
);

CREATE INDEX idx_audit_events_session ON public.audit_events (session_id, seq);

GRANT SELECT ON public.audit_events TO authenticated;
GRANT ALL ON public.audit_events TO service_role;
ALTER TABLE public.audit_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Participants can view their work record"
  ON public.audit_events FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.work_packs wp
    WHERE wp.session_id = audit_events.session_id
      AND (auth.uid() = wp.client_id OR auth.uid() = wp.developer_id)
  ));

CREATE OR REPLACE FUNCTION public.audit_events_append_only()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  RAISE EXCEPTION 'audit_events is append-only: % is not permitted', TG_OP;
END;
$$;

CREATE TRIGGER audit_events_no_mutation
  BEFORE UPDATE OR DELETE ON public.audit_events
  FOR EACH ROW EXECUTE FUNCTION public.audit_events_append_only();

-- ============ verification_receipts ============
CREATE TABLE public.verification_receipts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID NOT NULL UNIQUE,
  work_pack_id UUID REFERENCES public.work_packs(id) ON DELETE SET NULL,
  public_id TEXT NOT NULL UNIQUE,
  root_hash TEXT NOT NULL,
  terms_hash TEXT NOT NULL DEFAULT '',
  event_count INTEGER NOT NULL DEFAULT 0,
  first_event_at TIMESTAMPTZ,
  last_event_at TIMESTAMPTZ,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.verification_receipts TO authenticated;
GRANT ALL ON public.verification_receipts TO service_role;
ALTER TABLE public.verification_receipts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Participants can view their receipt"
  ON public.verification_receipts FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.work_packs wp
    WHERE wp.session_id = verification_receipts.session_id
      AND (auth.uid() = wp.client_id OR auth.uid() = wp.developer_id)
  ));

-- Public, redacted view for signed-out verification
CREATE VIEW public.public_receipts
WITH (security_invoker = off) AS
SELECT
  r.public_id,
  r.root_hash,
  r.terms_hash,
  r.event_count,
  r.first_event_at,
  r.last_event_at,
  r.issued_at
FROM public.verification_receipts r;

GRANT SELECT ON public.public_receipts TO anon, authenticated;

-- ============ updated_at trigger ============
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_work_packs_updated_at
  BEFORE UPDATE ON public.work_packs
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============ realtime ============
ALTER TABLE public.audit_events REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.audit_events;