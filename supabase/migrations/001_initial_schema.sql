-- SUMMON Platform Schema

-- Profiles
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text,
  full_name text,
  avatar_url text,
  role text NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'developer', 'admin')),
  credits integer NOT NULL DEFAULT 50,
  plan text NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'team', 'enterprise')),
  is_online boolean NOT NULL DEFAULT false,
  skills text[],
  hourly_rate integer NOT NULL DEFAULT 15,
  rating numeric,
  total_sessions integer NOT NULL DEFAULT 0,
  total_earnings integer NOT NULL DEFAULT 0,
  bio text,
  github_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Projects
CREATE TABLE public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived', 'deployed')),
  tech_stack text[],
  preview_url text,
  repo_url text,
  is_public boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Agents
CREATE TABLE public.agents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  type text NOT NULL DEFAULT 'chatbot' CHECK (type IN ('chatbot', 'workflow', 'assistant', 'custom')),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused')),
  config jsonb,
  project_id uuid REFERENCES public.projects(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Help Requests
CREATE TABLE public.help_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  developer_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  project_id uuid REFERENCES public.projects(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'matched', 'active', 'completed', 'cancelled')),
  description text,
  credits_offered integer NOT NULL DEFAULT 50,
  credits_paid integer,
  started_at timestamptz,
  completed_at timestamptz,
  rating integer CHECK (rating >= 1 AND rating <= 5),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Messages
CREATE TABLE public.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  help_request_id uuid NOT NULL REFERENCES public.help_requests(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content text NOT NULL,
  type text NOT NULL DEFAULT 'text' CHECK (type IN ('text', 'code', 'system')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Transactions
CREATE TABLE public.transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('credit_purchase', 'dev_payment', 'dev_earning', 'subscription', 'refund')),
  amount integer NOT NULL,
  description text,
  help_request_id uuid REFERENCES public.help_requests(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.help_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Public profiles are viewable by everyone" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Projects policies
CREATE POLICY "Users can view own projects" ON public.projects FOR SELECT USING (auth.uid() = owner_id OR is_public = true);
CREATE POLICY "Users can insert own projects" ON public.projects FOR INSERT WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Users can update own projects" ON public.projects FOR UPDATE USING (auth.uid() = owner_id);
CREATE POLICY "Users can delete own projects" ON public.projects FOR DELETE USING (auth.uid() = owner_id);

-- Agents policies
CREATE POLICY "Users can view own agents" ON public.agents FOR SELECT USING (auth.uid() = owner_id);
CREATE POLICY "Users can insert own agents" ON public.agents FOR INSERT WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Users can update own agents" ON public.agents FOR UPDATE USING (auth.uid() = owner_id);
CREATE POLICY "Users can delete own agents" ON public.agents FOR DELETE USING (auth.uid() = owner_id);

-- Help requests policies
CREATE POLICY "Users can view their help requests" ON public.help_requests FOR SELECT
  USING (auth.uid() = requester_id OR auth.uid() = developer_id OR (status = 'pending' AND developer_id IS NULL));
CREATE POLICY "Users can create help requests" ON public.help_requests FOR INSERT WITH CHECK (auth.uid() = requester_id);
CREATE POLICY "Participants can update help requests" ON public.help_requests FOR UPDATE
  USING (auth.uid() = requester_id OR auth.uid() = developer_id);

-- Messages policies
CREATE POLICY "Participants can view messages" ON public.messages FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.help_requests hr WHERE hr.id = help_request_id AND (hr.requester_id = auth.uid() OR hr.developer_id = auth.uid())));
CREATE POLICY "Participants can send messages" ON public.messages FOR INSERT
  WITH CHECK (auth.uid() = sender_id AND EXISTS (SELECT 1 FROM public.help_requests hr WHERE hr.id = help_request_id AND (hr.requester_id = auth.uid() OR hr.developer_id = auth.uid())));

-- Transactions policies
CREATE POLICY "Users can view own transactions" ON public.transactions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own transactions" ON public.transactions FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name'),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Enable realtime for messages and help_requests
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.help_requests;

-- Seed: Developer profiles (using fixed UUIDs for seed data)
INSERT INTO auth.users (id, email, instance_id, aud, role, encrypted_password, email_confirmed_at, created_at, updated_at, confirmation_token, raw_user_meta_data)
VALUES
  ('d0000001-0000-0000-0000-000000000001', 'sarah.chen@example.com', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', '$2a$10$abcdefghijklmnopqrstuvwxyz012345678901234567890123456', now(), now(), now(), '', '{"full_name":"Sarah Chen"}'),
  ('d0000002-0000-0000-0000-000000000002', 'marcus.rivera@example.com', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', '$2a$10$abcdefghijklmnopqrstuvwxyz012345678901234567890123456', now(), now(), now(), '', '{"full_name":"Marcus Rivera"}'),
  ('d0000003-0000-0000-0000-000000000003', 'aisha.patel@example.com', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', '$2a$10$abcdefghijklmnopqrstuvwxyz012345678901234567890123456', now(), now(), now(), '', '{"full_name":"Aisha Patel"}'),
  ('d0000004-0000-0000-0000-000000000004', 'kai.tanaka@example.com', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', '$2a$10$abcdefghijklmnopqrstuvwxyz012345678901234567890123456', now(), now(), now(), '', '{"full_name":"Kai Tanaka"}'),
  ('d0000005-0000-0000-0000-000000000005', 'james.obrien@example.com', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', '$2a$10$abcdefghijklmnopqrstuvwxyz012345678901234567890123456', now(), now(), now(), '', '{"full_name":"James O''Brien"}'),
  ('d0000006-0000-0000-0000-000000000006', 'elena.volkov@example.com', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', '$2a$10$abcdefghijklmnopqrstuvwxyz012345678901234567890123456', now(), now(), now(), '', '{"full_name":"Elena Volkov"}'),
  ('d0000007-0000-0000-0000-000000000007', 'david.kim@example.com', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', '$2a$10$abcdefghijklmnopqrstuvwxyz012345678901234567890123456', now(), now(), now(), '', '{"full_name":"David Kim"}'),
  ('d0000008-0000-0000-0000-000000000008', 'yuki.matsuda@example.com', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', '$2a$10$abcdefghijklmnopqrstuvwxyz012345678901234567890123456', now(), now(), now(), '', '{"full_name":"Yuki Matsuda"}')
ON CONFLICT DO NOTHING;

-- Seed profiles
INSERT INTO public.profiles (id, email, full_name, role, skills, hourly_rate, rating, total_sessions, total_earnings, is_online, bio) VALUES
  ('d0000001-0000-0000-0000-000000000001', 'sarah.chen@example.com', 'Sarah Chen', 'developer', ARRAY['React','TypeScript','Next.js'], 15, 4.9, 127, 12400, true, 'Full-stack developer specializing in React and TypeScript'),
  ('d0000002-0000-0000-0000-000000000002', 'marcus.rivera@example.com', 'Marcus Rivera', 'developer', ARRAY['Python','FastAPI','PostgreSQL'], 20, 4.8, 89, 8900, true, 'Backend engineer with 5+ years in Python'),
  ('d0000003-0000-0000-0000-000000000003', 'aisha.patel@example.com', 'Aisha Patel', 'developer', ARRAY['React Native','Flutter','Swift'], 18, 4.9, 156, 15600, true, 'Mobile app developer'),
  ('d0000004-0000-0000-0000-000000000004', 'kai.tanaka@example.com', 'Kai Tanaka', 'developer', ARRAY['Figma','CSS','Tailwind'], 12, 4.7, 203, 20300, false, 'UI/UX designer and CSS wizard'),
  ('d0000005-0000-0000-0000-000000000005', 'james.obrien@example.com', 'James O''Brien', 'developer', ARRAY['Go','Kubernetes','Terraform'], 25, 4.8, 112, 11200, true, 'DevOps and infrastructure specialist'),
  ('d0000006-0000-0000-0000-000000000006', 'elena.volkov@example.com', 'Elena Volkov', 'developer', ARRAY['ML','PyTorch','LLMs'], 30, 5.0, 43, 4300, false, 'ML engineer focused on LLMs'),
  ('d0000007-0000-0000-0000-000000000007', 'david.kim@example.com', 'David Kim', 'developer', ARRAY['Node.js','AWS','Docker'], 18, 4.6, 74, 7400, true, 'Cloud infrastructure and Node.js expert'),
  ('d0000008-0000-0000-0000-000000000008', 'yuki.matsuda@example.com', 'Yuki Matsuda', 'developer', ARRAY['Vue.js','GraphQL','Firebase'], 14, 4.7, 98, 9800, true, 'Frontend developer with Vue.js expertise')
ON CONFLICT (id) DO NOTHING;

-- Seed projects
INSERT INTO public.projects (owner_id, name, description, status, tech_stack, is_public) VALUES
  ('d0000001-0000-0000-0000-000000000001', 'E-commerce Store', 'Full-featured online store with Stripe payments', 'deployed', ARRAY['React','Node.js','Stripe'], true),
  ('d0000001-0000-0000-0000-000000000001', 'Portfolio Site', 'Personal portfolio with blog', 'active', ARRAY['Next.js','MDX','Tailwind'], true),
  ('d0000002-0000-0000-0000-000000000002', 'SaaS Dashboard', 'Analytics dashboard for SaaS metrics', 'deployed', ARRAY['React','Supabase','Recharts'], true),
  ('d0000003-0000-0000-0000-000000000003', 'Blog Platform', 'Content management system', 'active', ARRAY['Astro','Tailwind','CMS'], false);

-- Seed agents
INSERT INTO public.agents (owner_id, name, description, type, status) VALUES
  ('d0000001-0000-0000-0000-000000000001', 'Support Bot', 'Handles customer support and refund requests', 'chatbot', 'active'),
  ('d0000002-0000-0000-0000-000000000002', 'Code Reviewer', 'Automated PR reviews and suggestions', 'workflow', 'active');

-- Seed transactions
INSERT INTO public.transactions (user_id, type, amount, description) VALUES
  ('d0000001-0000-0000-0000-000000000001', 'credit_purchase', 500, 'Purchased 500 credits'),
  ('d0000001-0000-0000-0000-000000000001', 'dev_payment', 100, 'Payment to Marcus Rivera for API help'),
  ('d0000002-0000-0000-0000-000000000002', 'dev_earning', 100, 'Earned from TechCorp session'),
  ('d0000002-0000-0000-0000-000000000002', 'credit_purchase', 200, 'Purchased 200 credits');
