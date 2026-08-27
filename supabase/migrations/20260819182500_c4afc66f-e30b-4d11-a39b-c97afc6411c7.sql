-- applications
CREATE TABLE public.ambassador_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  full_name text NOT NULL,
  email text NOT NULL,
  track text NOT NULL DEFAULT 'city',
  city text,
  country text,
  community_links text[] NOT NULL DEFAULT '{}',
  community_size text,
  first_event_idea text,
  availability text,
  why_summon text,
  video_url text,
  status text NOT NULL DEFAULT 'submitted',
  admin_notes text,
  interview_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.ambassador_applications TO authenticated;
GRANT INSERT ON public.ambassador_applications TO anon;
GRANT ALL ON public.ambassador_applications TO service_role;
ALTER TABLE public.ambassador_applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anyone can apply" ON public.ambassador_applications FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "read own or admin" ON public.ambassador_applications FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.current_profile_role() = 'admin');
CREATE POLICY "admin updates" ON public.ambassador_applications FOR UPDATE TO authenticated
  USING (public.current_profile_role() = 'admin') WITH CHECK (public.current_profile_role() = 'admin');
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.ambassador_applications
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ambassadors
CREATE TABLE public.ambassadors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  application_id uuid REFERENCES public.ambassador_applications(id) ON DELETE SET NULL,
  handle text NOT NULL UNIQUE,
  display_name text NOT NULL,
  bio text,
  city text,
  country text,
  track text NOT NULL DEFAULT 'city',
  avatar_url text,
  links jsonb NOT NULL DEFAULT '{}'::jsonb,
  tier text NOT NULL DEFAULT 'scout',
  points integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'active',
  approved_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.ambassadors TO authenticated;
GRANT SELECT ON public.ambassadors TO anon;
GRANT ALL ON public.ambassadors TO service_role;
ALTER TABLE public.ambassadors ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.ambassadors
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE OR REPLACE FUNCTION public.current_ambassador_id()
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT id FROM public.ambassadors WHERE user_id = auth.uid() LIMIT 1
$$;

CREATE POLICY "public reads active ambassadors" ON public.ambassadors FOR SELECT TO anon, authenticated USING (status = 'active');
CREATE POLICY "read own ambassador row" ON public.ambassadors FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.current_profile_role() = 'admin');
CREATE POLICY "update own ambassador row" ON public.ambassadors FOR UPDATE TO authenticated
  USING (user_id = auth.uid() OR public.current_profile_role() = 'admin')
  WITH CHECK (user_id = auth.uid() OR public.current_profile_role() = 'admin');
CREATE POLICY "admin creates ambassadors" ON public.ambassadors FOR INSERT TO authenticated
  WITH CHECK (public.current_profile_role() = 'admin');

-- playbooks
CREATE TABLE public.event_playbooks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL UNIQUE,
  title text NOT NULL,
  summary text NOT NULL,
  format text NOT NULL,
  duration_minutes integer NOT NULL DEFAULT 90,
  difficulty text NOT NULL DEFAULT 'easy',
  materials text[] NOT NULL DEFAULT '{}',
  run_of_show jsonb NOT NULL DEFAULT '[]'::jsonb,
  sort integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.event_playbooks TO anon, authenticated;
GRANT ALL ON public.event_playbooks TO service_role;
ALTER TABLE public.event_playbooks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "playbooks readable" ON public.event_playbooks FOR SELECT TO anon, authenticated USING (active);

-- resources
CREATE TABLE public.ambassador_resources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  category text NOT NULL DEFAULT 'kit',
  kind text NOT NULL DEFAULT 'link',
  url text,
  file_path text,
  tier_required text NOT NULL DEFAULT 'scout',
  sort integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.ambassador_resources TO authenticated;
GRANT ALL ON public.ambassador_resources TO service_role;
ALTER TABLE public.ambassador_resources ENABLE ROW LEVEL SECURITY;
CREATE POLICY "resources readable by signed in" ON public.ambassador_resources FOR SELECT TO authenticated USING (active);

-- events
CREATE TABLE public.ambassador_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ambassador_id uuid NOT NULL REFERENCES public.ambassadors(id) ON DELETE CASCADE,
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  description text,
  cover_url text,
  playbook_key text,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz,
  timezone text NOT NULL DEFAULT 'UTC',
  location_type text NOT NULL DEFAULT 'in_person',
  venue text,
  online_url text,
  capacity integer,
  external_links jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'draft',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ambassador_events TO authenticated;
GRANT SELECT ON public.ambassador_events TO anon;
GRANT ALL ON public.ambassador_events TO service_role;
ALTER TABLE public.ambassador_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public reads published events" ON public.ambassador_events FOR SELECT TO anon, authenticated
  USING (status IN ('published','completed'));
CREATE POLICY "ambassador reads own events" ON public.ambassador_events FOR SELECT TO authenticated
  USING (ambassador_id = public.current_ambassador_id() OR public.current_profile_role() = 'admin');
CREATE POLICY "ambassador creates events" ON public.ambassador_events FOR INSERT TO authenticated
  WITH CHECK (ambassador_id = public.current_ambassador_id());
CREATE POLICY "ambassador updates own events" ON public.ambassador_events FOR UPDATE TO authenticated
  USING (ambassador_id = public.current_ambassador_id() OR public.current_profile_role() = 'admin')
  WITH CHECK (ambassador_id = public.current_ambassador_id() OR public.current_profile_role() = 'admin');
CREATE POLICY "ambassador deletes own draft events" ON public.ambassador_events FOR DELETE TO authenticated
  USING (ambassador_id = public.current_ambassador_id() AND status = 'draft');
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.ambassador_events
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- rsvps
CREATE TABLE public.event_rsvps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.ambassador_events(id) ON DELETE CASCADE,
  name text NOT NULL,
  email text NOT NULL,
  note text,
  status text NOT NULL DEFAULT 'registered',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (event_id, email)
);
GRANT SELECT, INSERT, UPDATE ON public.event_rsvps TO authenticated;
GRANT INSERT ON public.event_rsvps TO anon;
GRANT ALL ON public.event_rsvps TO service_role;
ALTER TABLE public.event_rsvps ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anyone can rsvp" ON public.event_rsvps FOR INSERT TO anon, authenticated WITH CHECK (
  EXISTS (SELECT 1 FROM public.ambassador_events e WHERE e.id = event_id AND e.status = 'published')
);
CREATE POLICY "host reads rsvps" ON public.event_rsvps FOR SELECT TO authenticated USING (
  public.current_profile_role() = 'admin' OR EXISTS (
    SELECT 1 FROM public.ambassador_events e WHERE e.id = event_id AND e.ambassador_id = public.current_ambassador_id()
  )
);
CREATE POLICY "host updates rsvps" ON public.event_rsvps FOR UPDATE TO authenticated USING (
  public.current_profile_role() = 'admin' OR EXISTS (
    SELECT 1 FROM public.ambassador_events e WHERE e.id = event_id AND e.ambassador_id = public.current_ambassador_id()
  )
) WITH CHECK (true);

-- members
CREATE TABLE public.ambassador_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ambassador_id uuid NOT NULL REFERENCES public.ambassadors(id) ON DELETE CASCADE,
  email text NOT NULL,
  name text,
  source text NOT NULL DEFAULT 'profile',
  consent boolean NOT NULL DEFAULT true,
  unsubscribed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (ambassador_id, email)
);
GRANT SELECT, INSERT, UPDATE ON public.ambassador_members TO authenticated;
GRANT INSERT ON public.ambassador_members TO anon;
GRANT ALL ON public.ambassador_members TO service_role;
ALTER TABLE public.ambassador_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anyone can join a list" ON public.ambassador_members FOR INSERT TO anon, authenticated WITH CHECK (
  EXISTS (SELECT 1 FROM public.ambassadors a WHERE a.id = ambassador_id AND a.status = 'active')
);
CREATE POLICY "ambassador reads own members" ON public.ambassador_members FOR SELECT TO authenticated
  USING (ambassador_id = public.current_ambassador_id() OR public.current_profile_role() = 'admin');
CREATE POLICY "ambassador updates own members" ON public.ambassador_members FOR UPDATE TO authenticated
  USING (ambassador_id = public.current_ambassador_id() OR public.current_profile_role() = 'admin')
  WITH CHECK (ambassador_id = public.current_ambassador_id() OR public.current_profile_role() = 'admin');

-- recaps
CREATE TABLE public.event_recaps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL UNIQUE REFERENCES public.ambassador_events(id) ON DELETE CASCADE,
  ambassador_id uuid NOT NULL REFERENCES public.ambassadors(id) ON DELETE CASCADE,
  attendance_count integer NOT NULL DEFAULT 0,
  photo_paths text[] NOT NULL DEFAULT '{}',
  social_links text[] NOT NULL DEFAULT '{}',
  projects_built text[] NOT NULL DEFAULT '{}',
  highlights text,
  status text NOT NULL DEFAULT 'pending',
  reviewed_by uuid,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.event_recaps TO authenticated;
GRANT SELECT ON public.event_recaps TO anon;
GRANT ALL ON public.event_recaps TO service_role;
ALTER TABLE public.event_recaps ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public reads approved recaps" ON public.event_recaps FOR SELECT TO anon, authenticated USING (status = 'approved');
CREATE POLICY "ambassador reads own recaps" ON public.event_recaps FOR SELECT TO authenticated
  USING (ambassador_id = public.current_ambassador_id() OR public.current_profile_role() = 'admin');
CREATE POLICY "ambassador creates own recaps" ON public.event_recaps FOR INSERT TO authenticated
  WITH CHECK (ambassador_id = public.current_ambassador_id());
CREATE POLICY "ambassador updates own pending recaps" ON public.event_recaps FOR UPDATE TO authenticated
  USING ((ambassador_id = public.current_ambassador_id() AND status = 'pending') OR public.current_profile_role() = 'admin')
  WITH CHECK (true);
CREATE TRIGGER set_updated_at BEFORE UPDATE ON public.event_recaps
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- points ledger
CREATE TABLE public.ambassador_points_ledger (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ambassador_id uuid NOT NULL REFERENCES public.ambassadors(id) ON DELETE CASCADE,
  action text NOT NULL,
  points integer NOT NULL,
  note text,
  ref_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.ambassador_points_ledger TO authenticated;
GRANT ALL ON public.ambassador_points_ledger TO service_role;
ALTER TABLE public.ambassador_points_ledger ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ambassador reads own points" ON public.ambassador_points_ledger FOR SELECT TO authenticated
  USING (ambassador_id = public.current_ambassador_id() OR public.current_profile_role() = 'admin');

CREATE OR REPLACE FUNCTION public.award_ambassador_points(_ambassador_id uuid, _action text, _points integer, _note text DEFAULT NULL, _ref_id uuid DEFAULT NULL)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_total integer;
BEGIN
  INSERT INTO public.ambassador_points_ledger (ambassador_id, action, points, note, ref_id)
  VALUES (_ambassador_id, _action, _points, _note, _ref_id);

  SELECT COALESCE(SUM(points), 0) INTO v_total
    FROM public.ambassador_points_ledger WHERE ambassador_id = _ambassador_id;

  UPDATE public.ambassadors
     SET points = v_total,
         tier = CASE
           WHEN v_total >= 3000 THEN 'luminary'
           WHEN v_total >= 1000 THEN 'lead'
           WHEN v_total >= 250 THEN 'host'
           ELSE 'scout' END
   WHERE id = _ambassador_id;

  RETURN v_total;
END; $$;

INSERT INTO public.event_playbooks (key, title, summary, format, duration_minutes, difficulty, materials, run_of_show, sort) VALUES
('build-night','Build Night','A relaxed working session where everyone ships something small and demos it at the end.','In person or online',150,'easy',
 ARRAY['Intro slides','Wifi and power','Snacks','Demo timer'],
 '[{"t":"0:00","what":"Welcome and intros"},{"t":"0:15","what":"Live SUMMON demo"},{"t":"0:30","what":"Build time"},{"t":"2:00","what":"Demos"},{"t":"2:30","what":"Wrap and photos"}]'::jsonb, 1),
('campus-workshop','Campus Workshop','A guided workshop that takes students from idea to a working app in one sitting.','Classroom',120,'medium',
 ARRAY['Workshop deck','Starter prompts','Sign in sheet','Projector'],
 '[{"t":"0:00","what":"Why builders get stuck"},{"t":"0:20","what":"Guided build"},{"t":"1:20","what":"Summon a human demo"},{"t":"1:45","what":"Q and A"}]'::jsonb, 2),
('hackathon','Hackathon Track','Run a SUMMON track inside an existing hackathon, with credits and prizes for the best build.','Weekend',2880,'hard',
 ARRAY['Track brief','Judging rubric','Prize credits','Booth kit'],
 '[{"t":"Day 1","what":"Kickoff and track brief"},{"t":"Day 1","what":"Office hours"},{"t":"Day 2","what":"Judging and awards"}]'::jsonb, 3),
('office-hours','Office Hours','A recurring drop in session where people bring their stuck moment and leave unblocked.','Online',60,'easy',
 ARRAY['Video link','Queue sheet'],
 '[{"t":"0:00","what":"Open the room"},{"t":"0:05","what":"Work the queue"},{"t":"0:55","what":"Recap and next date"}]'::jsonb, 4),
('demo-day','Demo Day','Your community shows what they shipped, with a short SUMMON keynote to open.','In person',120,'medium',
 ARRAY['Stage or screen','Demo signup form','Camera'],
 '[{"t":"0:00","what":"Opening keynote"},{"t":"0:20","what":"Demos, 5 minutes each"},{"t":"1:30","what":"Networking"}]'::jsonb, 5),
('ama','Founder AMA','A live conversation with a builder or the SUMMON team, open to questions.','Online',60,'easy',
 ARRAY['Guest brief','Question doc','Recording setup'],
 '[{"t":"0:00","what":"Guest intro"},{"t":"0:10","what":"Interview"},{"t":"0:35","what":"Audience questions"}]'::jsonb, 6);

INSERT INTO public.ambassador_resources (title, description, category, kind, url, tier_required, sort) VALUES
('SUMMON intro deck','The core story deck. Use it to open any event.','decks','link','/assets','scout', 1),
('Workshop deck','Slide by slide guided build workshop.','decks','link','/assets','scout', 2),
('Demo script','A tight five minute live demo script that always lands.','guides','link','/assets','scout', 3),
('Logo and brand pack','Logos, marks, and color tokens for your posters and posts.','brand','link','/logos/summon-logo-main-v2.svg','scout', 4),
('Social post templates','Announcement, reminder, and recap post copy you can paste.','social','link','/assets','scout', 5),
('Event run of show checklist','Everything to do before, during, and after your event.','guides','link','/assets','scout', 6),
('Budget and reimbursement guide','What we cover, how to submit receipts, and turnaround time.','guides','link','/assets','host', 7),
('Code of conduct','The standard every SUMMON event runs on.','guides','link','/acceptable-use','scout', 8);