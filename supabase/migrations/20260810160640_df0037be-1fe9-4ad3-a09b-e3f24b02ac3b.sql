-- 1. Master agreements
CREATE TABLE public.master_agreements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  audience text NOT NULL CHECK (audience IN ('developer','client')),
  version text NOT NULL,
  title text NOT NULL,
  body text NOT NULL,
  clause_versions text[] NOT NULL DEFAULT '{}',
  body_hash text NOT NULL,
  effective_at timestamptz NOT NULL DEFAULT now(),
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (audience, version)
);

GRANT SELECT ON public.master_agreements TO authenticated;
GRANT SELECT ON public.master_agreements TO anon;
GRANT ALL ON public.master_agreements TO service_role;

ALTER TABLE public.master_agreements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read active master agreements"
  ON public.master_agreements FOR SELECT
  USING (active = true);

CREATE TRIGGER update_master_agreements_updated_at
  BEFORE UPDATE ON public.master_agreements
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 2. Acceptances
CREATE TABLE public.master_agreement_acceptances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  master_agreement_id uuid NOT NULL REFERENCES public.master_agreements(id) ON DELETE CASCADE,
  audience text NOT NULL,
  version text NOT NULL,
  terms_hash text NOT NULL,
  signer_name text,
  user_agent text,
  acknowledgements jsonb NOT NULL DEFAULT '{}'::jsonb,
  accepted_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, master_agreement_id)
);

GRANT SELECT, INSERT ON public.master_agreement_acceptances TO authenticated;
GRANT ALL ON public.master_agreement_acceptances TO service_role;

ALTER TABLE public.master_agreement_acceptances ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read their own master acceptances"
  ON public.master_agreement_acceptances FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own master acceptances"
  ON public.master_agreement_acceptances FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX idx_master_acceptances_user ON public.master_agreement_acceptances(user_id);

-- 3. Work packs link to the master agreement
ALTER TABLE public.work_packs
  ADD COLUMN IF NOT EXISTS master_agreement_id uuid REFERENCES public.master_agreements(id),
  ADD COLUMN IF NOT EXISTS master_version text;

ALTER TABLE public.work_packs ALTER COLUMN nda_text DROP NOT NULL;
ALTER TABLE public.work_packs ALTER COLUMN ip_assignment_text DROP NOT NULL;

-- 4. Seed v1 agreements (body text is filled in by the app clause library at first render;
--    the hash below is a placeholder replaced when the app publishes canonical text).
INSERT INTO public.master_agreements (audience, version, title, body, clause_versions, body_hash)
VALUES
  ('developer', 'v1', 'SUMMON Developer Master Agreement',
   'PLACEHOLDER: canonical text is rendered from the SUMMON clause library v1.',
   ARRAY['nda@v1','ip@v1','warranty@v1','liability@v1','contractor@v1'],
   'pending'),
  ('client', 'v1', 'SUMMON Client Master Agreement',
   'PLACEHOLDER: canonical text is rendered from the SUMMON clause library v1.',
   ARRAY['nda@v1','ip@v1','warranty@v1','liability@v1','contractor@v1'],
   'pending')
ON CONFLICT (audience, version) DO NOTHING;