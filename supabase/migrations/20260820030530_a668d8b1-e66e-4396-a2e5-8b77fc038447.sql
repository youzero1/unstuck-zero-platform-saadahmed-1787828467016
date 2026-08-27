-- 1. Ambassador credit grants -------------------------------------------------
CREATE TABLE public.ambassador_credit_grants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ambassador_id uuid NOT NULL REFERENCES public.ambassadors(id) ON DELETE CASCADE,
  credits integer NOT NULL CHECK (credits > 0),
  note text,
  expires_at timestamptz,
  revoked_at timestamptz,
  granted_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.ambassador_credit_grants TO authenticated;
GRANT ALL ON public.ambassador_credit_grants TO service_role;
ALTER TABLE public.ambassador_credit_grants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "ambassador reads own grants"
ON public.ambassador_credit_grants FOR SELECT TO authenticated
USING (ambassador_id = public.current_ambassador_id() OR public.current_profile_role() = 'admin');

-- 2. Credit codes ---------------------------------------------------------------
CREATE TABLE public.credit_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  label text,
  credits integer NOT NULL CHECK (credits > 0),
  max_uses integer NOT NULL DEFAULT 1 CHECK (max_uses > 0),
  uses integer NOT NULL DEFAULT 0,
  ambassador_id uuid REFERENCES public.ambassadors(id) ON DELETE SET NULL,
  event_id uuid REFERENCES public.ambassador_events(id) ON DELETE SET NULL,
  note text,
  expires_at timestamptz,
  status text NOT NULL DEFAULT 'active',
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.credit_codes TO authenticated;
GRANT ALL ON public.credit_codes TO service_role;
ALTER TABLE public.credit_codes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "ambassador reads own codes"
ON public.credit_codes FOR SELECT TO authenticated
USING (ambassador_id = public.current_ambassador_id() OR public.current_profile_role() = 'admin');

-- 3. Redemptions ----------------------------------------------------------------
CREATE TABLE public.credit_code_redemptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code_id uuid NOT NULL REFERENCES public.credit_codes(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  credits integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (code_id, user_id)
);

GRANT SELECT ON public.credit_code_redemptions TO authenticated;
GRANT ALL ON public.credit_code_redemptions TO service_role;
ALTER TABLE public.credit_code_redemptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "reads own or owned redemptions"
ON public.credit_code_redemptions FOR SELECT TO authenticated
USING (
  user_id = auth.uid()
  OR public.current_profile_role() = 'admin'
  OR EXISTS (
    SELECT 1 FROM public.credit_codes c
    WHERE c.id = code_id AND c.ambassador_id = public.current_ambassador_id()
  )
);

-- 4. Balance view ---------------------------------------------------------------
CREATE VIEW public.ambassador_credit_balances
WITH (security_invoker = on) AS
SELECT
  a.id AS ambassador_id,
  a.display_name,
  a.handle,
  COALESCE((
    SELECT SUM(g.credits) FROM public.ambassador_credit_grants g
    WHERE g.ambassador_id = a.id
      AND g.revoked_at IS NULL
      AND (g.expires_at IS NULL OR g.expires_at > now())
  ), 0)::int AS credits_granted,
  COALESCE((
    SELECT SUM(r.credits) FROM public.credit_code_redemptions r
    JOIN public.credit_codes c ON c.id = r.code_id
    WHERE c.ambassador_id = a.id
  ), 0)::int AS credits_used
FROM public.ambassadors a;

GRANT SELECT ON public.ambassador_credit_balances TO authenticated;
GRANT ALL ON public.ambassador_credit_balances TO service_role;

-- 5. Functions -------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.ambassador_credits_remaining(_ambassador_id uuid)
RETURNS integer LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT COALESCE((
    SELECT SUM(g.credits) FROM public.ambassador_credit_grants g
    WHERE g.ambassador_id = _ambassador_id
      AND g.revoked_at IS NULL
      AND (g.expires_at IS NULL OR g.expires_at > now())
  ), 0)::int
  - COALESCE((
    SELECT SUM(r.credits) FROM public.credit_code_redemptions r
    JOIN public.credit_codes c ON c.id = r.code_id
    WHERE c.ambassador_id = _ambassador_id
  ), 0)::int
$$;

CREATE OR REPLACE FUNCTION public.admin_grant_ambassador_credits(
  _ambassador_id uuid, _credits integer, _note text DEFAULT NULL, _expires_at timestamptz DEFAULT NULL
) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_id uuid;
BEGIN
  IF public.current_profile_role() <> 'admin' THEN
    RAISE EXCEPTION 'Only an admin can grant credits';
  END IF;
  INSERT INTO public.ambassador_credit_grants (ambassador_id, credits, note, expires_at, granted_by)
  VALUES (_ambassador_id, _credits, _note, _expires_at, auth.uid())
  RETURNING id INTO v_id;
  RETURN v_id;
END; $$;

CREATE OR REPLACE FUNCTION public.admin_expire_ambassador_grant(_grant_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF public.current_profile_role() <> 'admin' THEN
    RAISE EXCEPTION 'Only an admin can expire credits';
  END IF;
  UPDATE public.ambassador_credit_grants SET revoked_at = now() WHERE id = _grant_id AND revoked_at IS NULL;
END; $$;

CREATE OR REPLACE FUNCTION public.admin_create_credit_code(
  _credits integer,
  _max_uses integer,
  _label text DEFAULT NULL,
  _ambassador_id uuid DEFAULT NULL,
  _event_id uuid DEFAULT NULL,
  _expires_at timestamptz DEFAULT NULL,
  _note text DEFAULT NULL,
  _code text DEFAULT NULL
) RETURNS public.credit_codes LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_code text; v_row public.credit_codes; v_remaining integer;
BEGIN
  IF public.current_profile_role() <> 'admin' THEN
    RAISE EXCEPTION 'Only an admin can create credit codes';
  END IF;
  IF _credits <= 0 OR _max_uses <= 0 THEN
    RAISE EXCEPTION 'Credits and number of people must be greater than zero';
  END IF;

  IF _ambassador_id IS NOT NULL THEN
    v_remaining := public.ambassador_credits_remaining(_ambassador_id);
    IF v_remaining < _credits * _max_uses THEN
      RAISE EXCEPTION 'That ambassador only has % credits left to hand out', v_remaining;
    END IF;
  END IF;

  v_code := upper(btrim(COALESCE(NULLIF(_code, ''), 'SUMMON-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 6))));

  INSERT INTO public.credit_codes (code, label, credits, max_uses, ambassador_id, event_id, expires_at, note, created_by)
  VALUES (v_code, _label, _credits, _max_uses, _ambassador_id, _event_id, _expires_at, _note, auth.uid())
  RETURNING * INTO v_row;

  RETURN v_row;
END; $$;

CREATE OR REPLACE FUNCTION public.admin_expire_credit_code(_code_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF public.current_profile_role() <> 'admin' THEN
    RAISE EXCEPTION 'Only an admin can expire credit codes';
  END IF;
  UPDATE public.credit_codes SET status = 'expired', expires_at = LEAST(COALESCE(expires_at, now()), now())
  WHERE id = _code_id;
END; $$;

CREATE OR REPLACE FUNCTION public.redeem_credit_code(p_code text)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_code public.credit_codes; v_remaining integer;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'You must be signed in to use a credit code.';
  END IF;

  SELECT * INTO v_code FROM public.credit_codes
   WHERE code = upper(btrim(p_code)) FOR UPDATE;

  IF v_code.id IS NULL THEN
    RAISE EXCEPTION 'That code is not valid.';
  END IF;
  IF v_code.status <> 'active' OR (v_code.expires_at IS NOT NULL AND v_code.expires_at <= now()) THEN
    RAISE EXCEPTION 'That code has expired.';
  END IF;
  IF v_code.uses >= v_code.max_uses THEN
    RAISE EXCEPTION 'That code has already been fully claimed.';
  END IF;
  IF EXISTS (SELECT 1 FROM public.credit_code_redemptions WHERE code_id = v_code.id AND user_id = auth.uid()) THEN
    RAISE EXCEPTION 'You have already used this code.';
  END IF;

  IF v_code.ambassador_id IS NOT NULL THEN
    v_remaining := public.ambassador_credits_remaining(v_code.ambassador_id);
    IF v_remaining < v_code.credits THEN
      RAISE EXCEPTION 'This code is out of credits.';
    END IF;
  END IF;

  INSERT INTO public.credit_code_redemptions (code_id, user_id, credits)
  VALUES (v_code.id, auth.uid(), v_code.credits);

  UPDATE public.credit_codes SET uses = uses + 1 WHERE id = v_code.id;
  UPDATE public.profiles SET credits = credits + v_code.credits WHERE id = auth.uid();

  RETURN v_code.credits;
END; $$;

GRANT EXECUTE ON FUNCTION public.redeem_credit_code(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_create_credit_code(integer, integer, text, uuid, uuid, timestamptz, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_expire_credit_code(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_grant_ambassador_credits(uuid, integer, text, timestamptz) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_expire_ambassador_grant(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.ambassador_credits_remaining(uuid) TO authenticated;