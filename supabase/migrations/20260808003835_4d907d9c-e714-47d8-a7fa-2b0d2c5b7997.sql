ALTER TABLE public.work_pack_acceptances
  ADD COLUMN IF NOT EXISTS signer_name text,
  ADD COLUMN IF NOT EXISTS clause_versions text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS user_agent text,
  ADD COLUMN IF NOT EXISTS acknowledgements jsonb NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE public.work_packs
  ADD COLUMN IF NOT EXISTS clause_versions text[] NOT NULL DEFAULT '{}';