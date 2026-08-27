-- Human security reviews, controls, findings, and public certificates.

CREATE TABLE public.security_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL,
  help_request_id uuid REFERENCES public.help_requests(id),
  work_pack_id uuid REFERENCES public.work_packs(id),
  project_id uuid REFERENCES public.projects(id),
  client_id uuid NOT NULL,
  reviewer_id uuid,
  standard_version text NOT NULL DEFAULT 'SSS v1',
  app_name text NOT NULL DEFAULT 'Untitled app',
  scope jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'requested',
  validity_days integer NOT NULL DEFAULT 90,
  started_at timestamptz,
  completed_at timestamptz,
  valid_until timestamptz,
  supersedes_review_id uuid REFERENCES public.security_reviews(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE ON public.security_reviews TO authenticated;
GRANT ALL ON public.security_reviews TO service_role;
ALTER TABLE public.security_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Participants read their reviews" ON public.security_reviews
  FOR SELECT TO authenticated
  USING (client_id = auth.uid() OR reviewer_id = auth.uid());
CREATE POLICY "Clients create their reviews" ON public.security_reviews
  FOR INSERT TO authenticated
  WITH CHECK (client_id = auth.uid());
CREATE POLICY "Participants update their reviews" ON public.security_reviews
  FOR UPDATE TO authenticated
  USING (client_id = auth.uid() OR reviewer_id = auth.uid())
  WITH CHECK (client_id = auth.uid() OR reviewer_id = auth.uid());

CREATE TRIGGER update_security_reviews_updated_at
  BEFORE UPDATE ON public.security_reviews
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_security_reviews_client ON public.security_reviews(client_id);
CREATE INDEX idx_security_reviews_reviewer ON public.security_reviews(reviewer_id);
CREATE UNIQUE INDEX idx_security_reviews_session ON public.security_reviews(session_id);

-- Control-by-control results
CREATE TABLE public.security_review_controls (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  review_id uuid NOT NULL REFERENCES public.security_reviews(id) ON DELETE CASCADE,
  control_id text NOT NULL,
  domain_id text NOT NULL,
  result text NOT NULL,
  note text,
  evidence jsonb NOT NULL DEFAULT '{}'::jsonb,
  recorded_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (review_id, control_id)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.security_review_controls TO authenticated;
GRANT ALL ON public.security_review_controls TO service_role;
ALTER TABLE public.security_review_controls ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Participants read control results" ON public.security_review_controls
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.security_reviews r WHERE r.id = review_id AND (r.client_id = auth.uid() OR r.reviewer_id = auth.uid())));
CREATE POLICY "Reviewer writes control results" ON public.security_review_controls
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.security_reviews r WHERE r.id = review_id AND r.reviewer_id = auth.uid()));
CREATE POLICY "Reviewer updates control results" ON public.security_review_controls
  FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.security_reviews r WHERE r.id = review_id AND r.reviewer_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.security_reviews r WHERE r.id = review_id AND r.reviewer_id = auth.uid()));
CREATE POLICY "Reviewer removes control results" ON public.security_review_controls
  FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.security_reviews r WHERE r.id = review_id AND r.reviewer_id = auth.uid()));

CREATE TRIGGER update_security_review_controls_updated_at
  BEFORE UPDATE ON public.security_review_controls
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Findings stay private to the client and the reviewer
CREATE TABLE public.security_findings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  review_id uuid NOT NULL REFERENCES public.security_reviews(id) ON DELETE CASCADE,
  control_id text,
  severity text NOT NULL,
  title text NOT NULL,
  impact text NOT NULL DEFAULT '',
  reproduction text NOT NULL DEFAULT '',
  recommendation text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'open',
  raised_by uuid,
  resolved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.security_findings TO authenticated;
GRANT ALL ON public.security_findings TO service_role;
ALTER TABLE public.security_findings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Participants read findings" ON public.security_findings
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.security_reviews r WHERE r.id = review_id AND (r.client_id = auth.uid() OR r.reviewer_id = auth.uid())));
CREATE POLICY "Reviewer raises findings" ON public.security_findings
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.security_reviews r WHERE r.id = review_id AND r.reviewer_id = auth.uid()));
CREATE POLICY "Participants update findings" ON public.security_findings
  FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.security_reviews r WHERE r.id = review_id AND (r.client_id = auth.uid() OR r.reviewer_id = auth.uid())))
  WITH CHECK (EXISTS (SELECT 1 FROM public.security_reviews r WHERE r.id = review_id AND (r.client_id = auth.uid() OR r.reviewer_id = auth.uid())));
CREATE POLICY "Reviewer removes findings" ON public.security_findings
  FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.security_reviews r WHERE r.id = review_id AND r.reviewer_id = auth.uid()));

CREATE TRIGGER update_security_findings_updated_at
  BEFORE UPDATE ON public.security_findings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_security_findings_review ON public.security_findings(review_id);

-- Public certificates: no finding text, counts only
CREATE TABLE public.security_certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  review_id uuid NOT NULL REFERENCES public.security_reviews(id) ON DELETE CASCADE,
  public_id text NOT NULL UNIQUE,
  session_id uuid NOT NULL,
  app_name text NOT NULL,
  standard_version text NOT NULL,
  reviewer_name text NOT NULL DEFAULT 'SUMMON reviewer',
  reviewer_tier text,
  coverage_pct integer NOT NULL DEFAULT 0,
  controls_examined integer NOT NULL DEFAULT 0,
  controls_total integer NOT NULL DEFAULT 0,
  domains jsonb NOT NULL DEFAULT '[]'::jsonb,
  counts jsonb NOT NULL DEFAULT '{}'::jsonb,
  out_of_scope text,
  root_hash text NOT NULL,
  issued_at timestamptz NOT NULL DEFAULT now(),
  valid_until timestamptz,
  supersedes_public_id text,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.security_certificates TO anon;
GRANT SELECT ON public.security_certificates TO authenticated;
GRANT ALL ON public.security_certificates TO service_role;
ALTER TABLE public.security_certificates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Certificates are publicly readable" ON public.security_certificates
  FOR SELECT USING (true);

CREATE INDEX idx_security_certificates_review ON public.security_certificates(review_id);