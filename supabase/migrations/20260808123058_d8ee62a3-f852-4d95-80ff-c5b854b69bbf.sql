CREATE TABLE IF NOT EXISTS public.academy_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  track_id text NOT NULL,
  lesson_id text NOT NULL,
  read_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, lesson_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.academy_progress TO authenticated;
GRANT ALL ON public.academy_progress TO service_role;
ALTER TABLE public.academy_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own academy progress" ON public.academy_progress FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.academy_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  track_id text NOT NULL,
  score integer NOT NULL DEFAULT 0,
  total integer NOT NULL DEFAULT 0,
  passed boolean NOT NULL DEFAULT false,
  answers jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.academy_attempts TO authenticated;
GRANT ALL ON public.academy_attempts TO service_role;
ALTER TABLE public.academy_attempts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own academy attempts read" ON public.academy_attempts FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "own academy attempts insert" ON public.academy_attempts FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.academy_practice_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  submission jsonb NOT NULL DEFAULT '{}'::jsonb,
  score integer NOT NULL DEFAULT 0,
  total integer NOT NULL DEFAULT 0,
  passed boolean NOT NULL DEFAULT false,
  feedback jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.academy_practice_reviews TO authenticated;
GRANT ALL ON public.academy_practice_reviews TO service_role;
ALTER TABLE public.academy_practice_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own practice reviews read" ON public.academy_practice_reviews FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "own practice reviews insert" ON public.academy_practice_reviews FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS academy_tracks_completed text[] NOT NULL DEFAULT '{}';
ALTER TABLE public.dev_earnings ADD COLUMN IF NOT EXISTS base_share numeric NOT NULL DEFAULT 0.75;
ALTER TABLE public.dev_earnings ADD COLUMN IF NOT EXISTS multiplier numeric NOT NULL DEFAULT 1.0;
ALTER TABLE public.dev_earnings ADD COLUMN IF NOT EXISTS bonus_breakdown jsonb NOT NULL DEFAULT '[]'::jsonb;