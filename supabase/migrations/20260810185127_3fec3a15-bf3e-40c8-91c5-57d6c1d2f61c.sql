-- Partner organisations
CREATE TABLE public.partner_orgs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  org_type text NOT NULL DEFAULT 'university' CHECK (org_type IN ('university','government','accelerator','agency')),
  contact_email text,
  website text,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('pending','active','paused','archived')),
  funding_model text NOT NULL DEFAULT 'pooled' CHECK (funding_model IN ('pooled','allocated','self')),
  credit_pool integer NOT NULL DEFAULT 0,
  credits_spent integer NOT NULL DEFAULT 0,
  per_member_cap integer,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.partner_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES public.partner_orgs(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  member_role text NOT NULL DEFAULT 'member' CHECK (member_role IN ('admin','member')),
  credit_cap integer,
  credits_used integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('invited','active','removed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (org_id, user_id)
);

CREATE TABLE public.partner_cohorts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES public.partner_orgs(id) ON DELETE CASCADE,
  name text NOT NULL,
  code text NOT NULL UNIQUE,
  seat_limit integer,
  seats_used integer NOT NULL DEFAULT 0,
  member_credit_grant integer NOT NULL DEFAULT 0,
  starts_at timestamptz,
  ends_at timestamptz,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.cohort_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cohort_id uuid NOT NULL REFERENCES public.partner_cohorts(id) ON DELETE CASCADE,
  org_id uuid NOT NULL REFERENCES public.partner_orgs(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  joined_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (cohort_id, user_id)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.partner_orgs TO authenticated;
GRANT ALL ON public.partner_orgs TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.partner_members TO authenticated;
GRANT ALL ON public.partner_members TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.partner_cohorts TO authenticated;
GRANT ALL ON public.partner_cohorts TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cohort_members TO authenticated;
GRANT ALL ON public.cohort_members TO service_role;

-- Helper functions (security definer to avoid recursive policy evaluation)
CREATE OR REPLACE FUNCTION public.is_partner_admin(_org_id uuid, _user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.partner_members
    WHERE org_id = _org_id AND user_id = _user_id
      AND member_role = 'admin' AND status = 'active'
  )
$$;

CREATE OR REPLACE FUNCTION public.is_partner_member(_org_id uuid, _user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.partner_members
    WHERE org_id = _org_id AND user_id = _user_id AND status <> 'removed'
  )
$$;

ALTER TABLE public.partner_orgs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_cohorts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cohort_members ENABLE ROW LEVEL SECURITY;

-- partner_orgs
CREATE POLICY "Members can view their org" ON public.partner_orgs
  FOR SELECT TO authenticated
  USING (public.is_partner_member(id, auth.uid()) OR created_by = auth.uid());
CREATE POLICY "Users can create an org" ON public.partner_orgs
  FOR INSERT TO authenticated WITH CHECK (created_by = auth.uid());
CREATE POLICY "Admins can update their org" ON public.partner_orgs
  FOR UPDATE TO authenticated
  USING (public.is_partner_admin(id, auth.uid()))
  WITH CHECK (public.is_partner_admin(id, auth.uid()));

-- partner_members
CREATE POLICY "See own membership or org roster as admin" ON public.partner_members
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_partner_admin(org_id, auth.uid()));
CREATE POLICY "Join as self or be added by an admin" ON public.partner_members
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    OR public.is_partner_admin(org_id, auth.uid())
    OR EXISTS (SELECT 1 FROM public.partner_orgs o WHERE o.id = org_id AND o.created_by = auth.uid())
  );
CREATE POLICY "Admins can update members" ON public.partner_members
  FOR UPDATE TO authenticated
  USING (public.is_partner_admin(org_id, auth.uid()))
  WITH CHECK (public.is_partner_admin(org_id, auth.uid()));
CREATE POLICY "Admins can remove members" ON public.partner_members
  FOR DELETE TO authenticated
  USING (public.is_partner_admin(org_id, auth.uid()));

-- partner_cohorts
CREATE POLICY "Signed-in users can read cohorts" ON public.partner_cohorts
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins manage cohorts" ON public.partner_cohorts
  FOR INSERT TO authenticated WITH CHECK (public.is_partner_admin(org_id, auth.uid()));
CREATE POLICY "Admins update cohorts" ON public.partner_cohorts
  FOR UPDATE TO authenticated
  USING (public.is_partner_admin(org_id, auth.uid()))
  WITH CHECK (public.is_partner_admin(org_id, auth.uid()));
CREATE POLICY "Admins delete cohorts" ON public.partner_cohorts
  FOR DELETE TO authenticated USING (public.is_partner_admin(org_id, auth.uid()));

-- cohort_members
CREATE POLICY "See own cohort rows or org roster as admin" ON public.cohort_members
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_partner_admin(org_id, auth.uid()));
CREATE POLICY "Join a cohort as self" ON public.cohort_members
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() OR public.is_partner_admin(org_id, auth.uid()));
CREATE POLICY "Admins remove cohort members" ON public.cohort_members
  FOR DELETE TO authenticated USING (public.is_partner_admin(org_id, auth.uid()));

CREATE TRIGGER update_partner_orgs_updated_at BEFORE UPDATE ON public.partner_orgs
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_partner_members_updated_at BEFORE UPDATE ON public.partner_members
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_partner_cohorts_updated_at BEFORE UPDATE ON public.partner_cohorts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Allow a partner audience for master agreements
ALTER TABLE public.master_agreements DROP CONSTRAINT IF EXISTS master_agreements_audience_check;
ALTER TABLE public.master_agreements ADD CONSTRAINT master_agreements_audience_check
  CHECK (audience = ANY (ARRAY['developer'::text,'client'::text,'partner'::text]));