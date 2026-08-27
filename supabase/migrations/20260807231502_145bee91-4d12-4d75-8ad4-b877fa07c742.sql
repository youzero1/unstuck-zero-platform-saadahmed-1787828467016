ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS application_status text NOT NULL DEFAULT 'none',
  ADD COLUMN IF NOT EXISTS years_experience text,
  ADD COLUMN IF NOT EXISTS portfolio_url text,
  ADD COLUMN IF NOT EXISTS github_url text,
  ADD COLUMN IF NOT EXISTS linkedin_url text,
  ADD COLUMN IF NOT EXISTS timezone text,
  ADD COLUMN IF NOT EXISTS terms_accepted_at timestamptz,
  ADD COLUMN IF NOT EXISTS dev_application_status text,
  ADD COLUMN IF NOT EXISTS dev_specialties text[],
  ADD COLUMN IF NOT EXISTS dev_github_username text;