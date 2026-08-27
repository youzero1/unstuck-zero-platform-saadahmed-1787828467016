CREATE TABLE public.partner_invites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES public.partner_orgs(id) ON DELETE CASCADE,
  email text,
  member_role text NOT NULL DEFAULT 'admin' CHECK (member_role IN ('admin','member')),
  code text NOT NULL UNIQUE,
  note text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','revoked')),
  created_by uuid,
  accepted_by uuid,
  accepted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.partner_invites TO authenticated;
GRANT ALL ON public.partner_invites TO service_role;

ALTER TABLE public.partner_invites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins view org invites" ON public.partner_invites
  FOR SELECT TO authenticated USING (public.is_partner_admin(org_id, auth.uid()));

CREATE POLICY "Admins create org invites" ON public.partner_invites
  FOR INSERT TO authenticated WITH CHECK (public.is_partner_admin(org_id, auth.uid()));

CREATE POLICY "Admins update org invites" ON public.partner_invites
  FOR UPDATE TO authenticated USING (public.is_partner_admin(org_id, auth.uid()))
  WITH CHECK (public.is_partner_admin(org_id, auth.uid()));

CREATE POLICY "Admins delete org invites" ON public.partner_invites
  FOR DELETE TO authenticated USING (public.is_partner_admin(org_id, auth.uid()));

CREATE TRIGGER update_partner_invites_updated_at BEFORE UPDATE ON public.partner_invites
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE OR REPLACE FUNCTION public.redeem_partner_invite(p_code text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_invite public.partner_invites;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'You must be signed in.';
  END IF;

  SELECT * INTO v_invite FROM public.partner_invites
   WHERE code = upper(btrim(p_code)) AND status = 'pending'
   LIMIT 1;

  IF v_invite.id IS NULL THEN
    RAISE EXCEPTION 'That invite code is not valid or has already been used.';
  END IF;

  INSERT INTO public.partner_members (org_id, user_id, member_role, status)
  VALUES (v_invite.org_id, auth.uid(), v_invite.member_role, 'active')
  ON CONFLICT (org_id, user_id)
  DO UPDATE SET member_role = EXCLUDED.member_role, status = 'active';

  UPDATE public.partner_invites
     SET status = 'accepted', accepted_by = auth.uid(), accepted_at = now()
   WHERE id = v_invite.id;

  RETURN v_invite.org_id;
END;
$$;