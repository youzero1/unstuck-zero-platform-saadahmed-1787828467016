CREATE TABLE public.invite_codes (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  code text NOT NULL UNIQUE,
  kind text NOT NULL DEFAULT 'invite',
  audience text NOT NULL DEFAULT 'any',
  max_uses integer,
  current_uses integer NOT NULL DEFAULT 0,
  expires_at timestamp with time zone,
  active boolean NOT NULL DEFAULT true,
  note text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT invite_codes_kind_check CHECK (kind IN ('invite','promo')),
  CONSTRAINT invite_codes_audience_check CHECK (audience IN ('builder','developer','any'))
);

GRANT ALL ON public.invite_codes TO service_role;

ALTER TABLE public.invite_codes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage invite codes"
ON public.invite_codes FOR ALL
TO authenticated
USING (public.current_profile_role() = 'admin')
WITH CHECK (public.current_profile_role() = 'admin');

CREATE TRIGGER update_invite_codes_updated_at
BEFORE UPDATE ON public.invite_codes
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.invite_codes (code, kind, audience, note)
VALUES
  ('SUMMON', 'invite', 'builder', 'Builder beta code'),
  ('SUMMONDEV', 'invite', 'developer', 'Developer beta code'),
  ('FOUNDER', 'promo', 'any', 'Founder promo code');