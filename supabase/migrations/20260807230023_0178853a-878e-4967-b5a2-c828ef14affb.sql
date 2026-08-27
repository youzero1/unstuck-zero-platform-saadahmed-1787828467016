ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS latest_code text,
  ADD COLUMN IF NOT EXISTS chat_history jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS design_config jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS brief jsonb,
  ADD COLUMN IF NOT EXISTS is_multi_file boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS framework text NOT NULL DEFAULT 'html',
  ADD COLUMN IF NOT EXISTS entry_point text;

CREATE TABLE IF NOT EXISTS public.templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'general',
  thumbnail_url text,
  files jsonb NOT NULL DEFAULT '{}'::jsonb,
  remix_count integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.templates TO anon;
GRANT SELECT, UPDATE ON public.templates TO authenticated;
GRANT ALL ON public.templates TO service_role;

ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "Anyone can view published templates" ON public.templates FOR SELECT USING (is_published);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Authenticated can bump remix count" ON public.templates FOR UPDATE TO authenticated USING (is_published) WITH CHECK (is_published);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;