-- Extra profile fields the app expects
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS email text,
  ADD COLUMN IF NOT EXISTS bio text,
  ADD COLUMN IF NOT EXISTS skills text[],
  ADD COLUMN IF NOT EXISTS specialties text[],
  ADD COLUMN IF NOT EXISTS hourly_rate integer NOT NULL DEFAULT 15,
  ADD COLUMN IF NOT EXISTS rating numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_sessions integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_earnings integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS plan text NOT NULL DEFAULT 'free';

-- PROJECTS
CREATE TABLE IF NOT EXISTS public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT 'Untitled',
  description text,
  status text NOT NULL DEFAULT 'active',
  tech_stack text[],
  preview_url text,
  deployed_url text,
  repo_url text,
  is_public boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.projects TO authenticated;
GRANT SELECT ON public.projects TO anon;
GRANT ALL ON public.projects TO service_role;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "View own or public projects" ON public.projects FOR SELECT USING (auth.uid() = owner_id OR is_public);
CREATE POLICY "Insert own projects" ON public.projects FOR INSERT TO authenticated WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Update own projects" ON public.projects FOR UPDATE TO authenticated USING (auth.uid() = owner_id);
CREATE POLICY "Delete own projects" ON public.projects FOR DELETE TO authenticated USING (auth.uid() = owner_id);
CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON public.projects FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- PROJECT FILES
CREATE TABLE IF NOT EXISTS public.project_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  path text NOT NULL,
  content text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (project_id, path)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.project_files TO authenticated;
GRANT ALL ON public.project_files TO service_role;
ALTER TABLE public.project_files ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owner manages project files" ON public.project_files FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.owner_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.owner_id = auth.uid()));
CREATE TRIGGER update_project_files_updated_at BEFORE UPDATE ON public.project_files FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- HELP REQUESTS
CREATE TABLE IF NOT EXISTS public.help_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  developer_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  matched_developer_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  preferred_developer_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  project_id uuid REFERENCES public.projects(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'pending',
  request_type text NOT NULL DEFAULT 'bug_fix',
  description text,
  prompt text,
  brief jsonb,
  tech_stack text[],
  credits_offered integer NOT NULL DEFAULT 50,
  credits_paid integer,
  match_expires_at timestamptz,
  started_at timestamptz,
  completed_at timestamptz,
  rating integer,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.help_requests TO authenticated;
GRANT ALL ON public.help_requests TO service_role;
ALTER TABLE public.help_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "View own or open requests" ON public.help_requests FOR SELECT TO authenticated
  USING (auth.uid() = requester_id OR auth.uid() = developer_id OR auth.uid() = matched_developer_id OR status = 'open_queue' OR (status = 'pending' AND developer_id IS NULL));
CREATE POLICY "Create own requests" ON public.help_requests FOR INSERT TO authenticated WITH CHECK (auth.uid() = requester_id);
CREATE POLICY "Participants update requests" ON public.help_requests FOR UPDATE TO authenticated
  USING (auth.uid() = requester_id OR auth.uid() = developer_id OR auth.uid() = matched_developer_id);

-- JOB SESSIONS
CREATE TABLE IF NOT EXISTS public.job_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  help_request_id uuid NOT NULL REFERENCES public.help_requests(id) ON DELETE CASCADE,
  dev_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'active',
  job_type text NOT NULL DEFAULT 'bug',
  tier text NOT NULL DEFAULT 'verified',
  credits_charged integer NOT NULL DEFAULT 0,
  platform_fee_credits integer NOT NULL DEFAULT 0,
  dev_earnings_credits integer NOT NULL DEFAULT 0,
  completion_summary text,
  revision_count integer NOT NULL DEFAULT 0,
  marked_complete_at timestamptz,
  auto_approve_at timestamptz,
  resolved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.job_sessions TO authenticated;
GRANT ALL ON public.job_sessions TO service_role;
ALTER TABLE public.job_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Participants view sessions" ON public.job_sessions FOR SELECT TO authenticated USING (auth.uid() = dev_id OR auth.uid() = client_id);
CREATE POLICY "Dev creates session" ON public.job_sessions FOR INSERT TO authenticated WITH CHECK (auth.uid() = dev_id);
CREATE POLICY "Participants update sessions" ON public.job_sessions FOR UPDATE TO authenticated USING (auth.uid() = dev_id OR auth.uid() = client_id);
CREATE TRIGGER update_job_sessions_updated_at BEFORE UPDATE ON public.job_sessions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- MESSAGES
CREATE TABLE IF NOT EXISTS public.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  help_request_id uuid NOT NULL REFERENCES public.help_requests(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content text NOT NULL,
  type text NOT NULL DEFAULT 'text',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.messages TO authenticated;
GRANT ALL ON public.messages TO service_role;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Participants view messages" ON public.messages FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.help_requests hr WHERE hr.id = help_request_id AND (hr.requester_id = auth.uid() OR hr.developer_id = auth.uid())));
CREATE POLICY "Participants send messages" ON public.messages FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = sender_id AND EXISTS (SELECT 1 FROM public.help_requests hr WHERE hr.id = help_request_id AND (hr.requester_id = auth.uid() OR hr.developer_id = auth.uid())));

-- NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type text NOT NULL DEFAULT 'system',
  title text NOT NULL,
  body text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.notifications TO authenticated;
GRANT ALL ON public.notifications TO service_role;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "View own notifications" ON public.notifications FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Update own notifications" ON public.notifications FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- FAVORITE DEVS
CREATE TABLE IF NOT EXISTS public.favorite_devs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  developer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, developer_id)
);
GRANT SELECT, INSERT, DELETE ON public.favorite_devs TO authenticated;
GRANT ALL ON public.favorite_devs TO service_role;
ALTER TABLE public.favorite_devs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Manage own favorites" ON public.favorite_devs FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- TRANSACTIONS + DEV EARNINGS
CREATE TABLE IF NOT EXISTS public.transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type text NOT NULL,
  amount integer NOT NULL,
  description text,
  help_request_id uuid REFERENCES public.help_requests(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.transactions TO authenticated;
GRANT ALL ON public.transactions TO service_role;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "View own transactions" ON public.transactions FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Insert own transactions" ON public.transactions FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.dev_earnings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dev_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  job_session_id uuid REFERENCES public.job_sessions(id) ON DELETE SET NULL,
  credits integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.dev_earnings TO authenticated;
GRANT ALL ON public.dev_earnings TO service_role;
ALTER TABLE public.dev_earnings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Devs view own earnings" ON public.dev_earnings FOR SELECT TO authenticated USING (auth.uid() = dev_id);

-- FUNCTIONS
CREATE OR REPLACE FUNCTION public.create_notification(p_user_id uuid, p_type text, p_title text, p_body text DEFAULT NULL, p_metadata jsonb DEFAULT '{}'::jsonb)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_id uuid;
BEGIN
  INSERT INTO public.notifications (user_id, type, title, body, metadata)
  VALUES (p_user_id, p_type, p_title, p_body, COALESCE(p_metadata, '{}'::jsonb))
  RETURNING id INTO v_id;
  RETURN v_id;
END; $$;

CREATE OR REPLACE FUNCTION public.claim_help_request(p_request_id uuid, p_developer_id uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_rows integer;
BEGIN
  UPDATE public.help_requests
     SET developer_id = p_developer_id, status = 'matched', matched_developer_id = p_developer_id
   WHERE id = p_request_id AND developer_id IS NULL
     AND status IN ('pending','matching','open_queue','matched');
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  RETURN v_rows > 0;
END; $$;

CREATE OR REPLACE FUNCTION public.expire_match(p_request_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.help_requests
     SET matched_developer_id = NULL, match_expires_at = NULL, status = 'open_queue'
   WHERE id = p_request_id AND developer_id IS NULL;
END; $$;

CREATE OR REPLACE FUNCTION public.increment_completed_jobs(p_user_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.profiles
     SET total_completed_jobs = total_completed_jobs + 1, total_sessions = total_sessions + 1
   WHERE id = p_user_id;
END; $$;

ALTER PUBLICATION supabase_realtime ADD TABLE public.help_requests;
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;