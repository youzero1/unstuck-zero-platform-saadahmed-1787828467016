-- Hybrid routing: add columns to help_requests for match tracking + rich cards

-- New columns for routing
ALTER TABLE public.help_requests
  ADD COLUMN IF NOT EXISTS match_attempts integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS max_matches integer NOT NULL DEFAULT 3,
  ADD COLUMN IF NOT EXISTS matched_developer_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS match_expires_at timestamptz,
  ADD COLUMN IF NOT EXISTS request_type text DEFAULT 'bug_fix'
    CHECK (request_type IN ('bug_fix', 'feature_build', 'architecture', 'app_store_deploy')),
  ADD COLUMN IF NOT EXISTS tech_stack text[],
  ADD COLUMN IF NOT EXISTS prompt text;

-- Update status constraint to include new states
ALTER TABLE public.help_requests DROP CONSTRAINT IF EXISTS help_requests_status_check;
ALTER TABLE public.help_requests ADD CONSTRAINT help_requests_status_check
  CHECK (status IN ('pending', 'matching', 'matched', 'open_queue', 'accepted', 'active', 'in_progress', 'completed', 'cancelled'));

-- Update RLS: devs can see open_queue requests
DROP POLICY IF EXISTS "Users can view their help requests" ON public.help_requests;
CREATE POLICY "Users can view their help requests" ON public.help_requests FOR SELECT
  USING (
    auth.uid() = requester_id
    OR auth.uid() = developer_id
    OR auth.uid() = matched_developer_id
    OR (status = 'pending' AND developer_id IS NULL)
    OR (status = 'open_queue')
  );

-- Claim function: race-condition safe accept for open queue
CREATE OR REPLACE FUNCTION public.claim_help_request(p_request_id uuid, p_developer_id uuid)
RETURNS boolean AS $$
DECLARE
  v_claimed boolean := false;
BEGIN
  UPDATE public.help_requests
  SET developer_id = p_developer_id,
      status = 'accepted',
      started_at = now()
  WHERE id = p_request_id
    AND (status = 'open_queue' OR (status IN ('matching', 'matched') AND matched_developer_id = p_developer_id))
    AND developer_id IS NULL
  RETURNING true INTO v_claimed;

  RETURN COALESCE(v_claimed, false);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Expire match function (called by edge function or cron)
CREATE OR REPLACE FUNCTION public.expire_match(p_request_id uuid)
RETURNS void AS $$
BEGIN
  UPDATE public.help_requests
  SET matched_developer_id = NULL,
      match_expires_at = NULL,
      match_attempts = match_attempts + 1,
      status = CASE
        WHEN match_attempts + 1 >= max_matches THEN 'open_queue'
        ELSE 'matching'
      END
  WHERE id = p_request_id
    AND status = 'matched'
    AND match_expires_at < now();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
