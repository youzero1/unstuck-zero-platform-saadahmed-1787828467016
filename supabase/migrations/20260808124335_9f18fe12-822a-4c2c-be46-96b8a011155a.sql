ALTER TABLE public.help_requests
  ADD COLUMN IF NOT EXISTS broadcast_waves jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS broadcast_started_at timestamptz,
  ADD COLUMN IF NOT EXISTS broadcast_wave_seconds integer NOT NULL DEFAULT 45;