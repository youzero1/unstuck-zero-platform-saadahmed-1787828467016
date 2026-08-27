ALTER TABLE public.ambassador_events
  ADD COLUMN IF NOT EXISTS logo_url text,
  ADD COLUMN IF NOT EXISTS gallery_urls text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS review_note text;

CREATE OR REPLACE FUNCTION public.guard_event_publish()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status IN ('published', 'completed')
     AND (TG_OP = 'INSERT' OR NEW.status IS DISTINCT FROM OLD.status)
     AND public.current_profile_role() <> 'admin' THEN
    NEW.status := 'pending_review';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS guard_event_publish_trg ON public.ambassador_events;
CREATE TRIGGER guard_event_publish_trg
BEFORE INSERT OR UPDATE ON public.ambassador_events
FOR EACH ROW EXECUTE FUNCTION public.guard_event_publish();