-- Analytics Events Table
CREATE TABLE IF NOT EXISTS public.analytics_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event text NOT NULL,
  properties jsonb DEFAULT '{}',
  user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  session_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_analytics_events_event ON public.analytics_events(event);
CREATE INDEX IF NOT EXISTS idx_analytics_events_user_id ON public.analytics_events(user_id);
CREATE INDEX IF NOT EXISTS idx_analytics_events_created_at ON public.analytics_events(created_at);
CREATE INDEX IF NOT EXISTS idx_analytics_events_session_id ON public.analytics_events(session_id);

-- Content flags table for moderation
CREATE TABLE IF NOT EXISTS public.content_flags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content_type text NOT NULL CHECK (content_type IN ('project', 'message', 'profile')),
  content_id uuid NOT NULL,
  flagged_by uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  reason text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'resolved', 'dismissed')),
  reviewed_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Admin logs for audit trail
CREATE TABLE IF NOT EXISTS public.admin_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  action text NOT NULL,
  target_type text,
  target_id uuid,
  details jsonb DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Usage tracking for rate limiting and analytics
CREATE TABLE IF NOT EXISTS public.usage_tracking (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  action text NOT NULL,
  count integer NOT NULL DEFAULT 1,
  period_start timestamptz NOT NULL,
  period_end timestamptz NOT NULL,
  metadata jsonb DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, action, period_start)
);

-- Add onboarded field to profiles if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'onboarded') THEN
    ALTER TABLE public.profiles ADD COLUMN onboarded boolean NOT NULL DEFAULT false;
  END IF;
END $$;

-- Add admin_notes field to help_requests if it doesn't exist  
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'help_requests' AND column_name = 'admin_notes') THEN
    ALTER TABLE public.help_requests ADD COLUMN admin_notes text;
  END IF;
END $$;

-- Add banned field to profiles if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'banned') THEN
    ALTER TABLE public.profiles ADD COLUMN banned boolean NOT NULL DEFAULT false;
  END IF;
END $$;

-- RLS Policies
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usage_tracking ENABLE ROW LEVEL SECURITY;

-- Analytics events: Insert only for authenticated users, select for admins
CREATE POLICY "Users can insert own analytics events" ON public.analytics_events 
  FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Admins can view analytics events" ON public.analytics_events
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Content flags: Users can flag content, admins can manage
CREATE POLICY "Users can flag content" ON public.content_flags
  FOR INSERT WITH CHECK (auth.uid() = flagged_by);

CREATE POLICY "Admins can manage content flags" ON public.content_flags
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Admin logs: Admins only
CREATE POLICY "Admins can manage admin logs" ON public.admin_logs
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Usage tracking: Users can view own, insert own, admins can view all
CREATE POLICY "Users can manage own usage tracking" ON public.usage_tracking
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all usage tracking" ON public.usage_tracking
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Function to increment usage tracking
CREATE OR REPLACE FUNCTION increment_usage(
  p_user_id uuid,
  p_action text,
  p_period_hours integer DEFAULT 24
) RETURNS void AS $$
DECLARE
  period_start timestamptz;
  period_end timestamptz;
BEGIN
  -- Calculate period boundaries
  period_start := date_trunc('hour', now()) - (EXTRACT(hour FROM now())::integer % p_period_hours) * interval '1 hour';
  period_end := period_start + (p_period_hours * interval '1 hour');
  
  -- Insert or update usage record
  INSERT INTO public.usage_tracking (user_id, action, count, period_start, period_end)
  VALUES (p_user_id, p_action, 1, period_start, period_end)
  ON CONFLICT (user_id, action, period_start)
  DO UPDATE SET 
    count = usage_tracking.count + 1,
    updated_at = now();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check usage limits
CREATE OR REPLACE FUNCTION check_usage_limit(
  p_user_id uuid,
  p_action text,
  p_limit integer,
  p_period_hours integer DEFAULT 24
) RETURNS boolean AS $$
DECLARE
  current_count integer;
  period_start timestamptz;
BEGIN
  -- Calculate period start
  period_start := date_trunc('hour', now()) - (EXTRACT(hour FROM now())::integer % p_period_hours) * interval '1 hour';
  
  -- Get current count for this period
  SELECT COALESCE(count, 0) INTO current_count
  FROM public.usage_tracking
  WHERE user_id = p_user_id 
    AND action = p_action 
    AND period_start = period_start;
  
  -- Return true if under limit
  RETURN current_count < p_limit;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for updated_at on usage_tracking
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_usage_tracking_updated_at ON public.usage_tracking;
CREATE TRIGGER update_usage_tracking_updated_at
  BEFORE UPDATE ON public.usage_tracking
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();