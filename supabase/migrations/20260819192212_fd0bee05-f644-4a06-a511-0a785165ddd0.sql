ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS access_status TEXT NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS access_requested_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS access_approved_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS access_note TEXT;

-- Everyone already using the platform keeps full access.
UPDATE public.profiles SET access_status = 'approved', access_approved_at = COALESCE(access_approved_at, now())
WHERE access_status = 'pending';

CREATE OR REPLACE FUNCTION public.guard_access_status()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.access_status IS DISTINCT FROM OLD.access_status
     OR NEW.access_approved_at IS DISTINCT FROM OLD.access_approved_at THEN
    IF NOT EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    ) AND auth.uid() IS NOT NULL THEN
      RAISE EXCEPTION 'Only an admin can change access status';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_guard_access_status ON public.profiles;
CREATE TRIGGER profiles_guard_access_status
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.guard_access_status();

REVOKE EXECUTE ON FUNCTION public.guard_access_status() FROM anon, authenticated;