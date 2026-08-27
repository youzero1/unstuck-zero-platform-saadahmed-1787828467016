-- Fundraising readiness metrics for October 2026

ALTER TABLE public.dev_applications
ADD COLUMN IF NOT EXISTS resume_url TEXT,
ADD COLUMN IF NOT EXISTS linkedin_url TEXT,
ADD COLUMN IF NOT EXISTS country TEXT,
ADD COLUMN IF NOT EXISTS state_region TEXT,
ADD COLUMN IF NOT EXISTS city TEXT,
ADD COLUMN IF NOT EXISTS location TEXT,
ADD COLUMN IF NOT EXISTS email_consent BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS email_consent_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS availability TEXT,
ADD COLUMN IF NOT EXISTS work_sample_url TEXT,
ADD COLUMN IF NOT EXISTS assessment_preference TEXT,
ADD COLUMN IF NOT EXISTS launch_cohort TEXT DEFAULT '2027',
ADD COLUMN IF NOT EXISTS score INTEGER;

ALTER TABLE public.waitlist
ADD COLUMN IF NOT EXISTS audience_segment TEXT DEFAULT 'builder',
ADD COLUMN IF NOT EXISTS full_name TEXT,
ADD COLUMN IF NOT EXISTS company TEXT,
ADD COLUMN IF NOT EXISTS role TEXT,
ADD COLUMN IF NOT EXISTS use_case TEXT,
ADD COLUMN IF NOT EXISTS country TEXT,
ADD COLUMN IF NOT EXISTS state_region TEXT,
ADD COLUMN IF NOT EXISTS city TEXT,
ADD COLUMN IF NOT EXISTS location TEXT,
ADD COLUMN IF NOT EXISTS email_consent BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS email_consent_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS source TEXT;

CREATE INDEX IF NOT EXISTS idx_waitlist_audience_segment ON public.waitlist(audience_segment);
CREATE INDEX IF NOT EXISTS idx_dev_applications_launch_cohort ON public.dev_applications(launch_cohort);
