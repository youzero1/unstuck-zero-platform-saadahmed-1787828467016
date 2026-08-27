-- User feedback table for floating feedback button
CREATE TABLE IF NOT EXISTS public.user_feedback (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  feedback_type text NOT NULL DEFAULT 'general' CHECK (feedback_type IN ('bug', 'feature', 'general')),
  comment text NOT NULL,
  page_url text,
  created_at timestamptz DEFAULT now() NOT NULL
);

ALTER TABLE public.user_feedback ENABLE ROW LEVEL SECURITY;

-- Users can insert their own feedback
CREATE POLICY "Users can insert own feedback" ON public.user_feedback
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can read their own feedback
CREATE POLICY "Users can read own feedback" ON public.user_feedback
  FOR SELECT USING (auth.uid() = user_id);
