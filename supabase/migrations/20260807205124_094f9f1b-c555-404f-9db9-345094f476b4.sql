DROP VIEW IF EXISTS public.public_receipts;

-- Anonymous verifiers may read ONLY these columns.
GRANT SELECT (public_id, root_hash, terms_hash, event_count, first_event_at, last_event_at, issued_at)
  ON public.verification_receipts TO anon;

CREATE POLICY "Anyone can verify a receipt by its public id"
  ON public.verification_receipts FOR SELECT TO anon
  USING (true);