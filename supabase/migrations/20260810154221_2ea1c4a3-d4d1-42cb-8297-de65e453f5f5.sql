ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS slug text,
  ADD COLUMN IF NOT EXISTS visibility text NOT NULL DEFAULT 'private',
  ADD COLUMN IF NOT EXISTS allow_remix boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS published_at timestamptz,
  ADD COLUMN IF NOT EXISTS remix_of uuid REFERENCES public.projects(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS remix_count integer NOT NULL DEFAULT 0;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'projects_visibility_check') THEN
    ALTER TABLE public.projects ADD CONSTRAINT projects_visibility_check CHECK (visibility IN ('private','public'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'projects_slug_key') THEN
    ALTER TABLE public.projects ADD CONSTRAINT projects_slug_key UNIQUE (slug);
  END IF;
END $$;

UPDATE public.projects SET visibility = 'public' WHERE is_public = true AND visibility <> 'public';

CREATE OR REPLACE FUNCTION public.sync_project_visibility()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  NEW.is_public := (NEW.visibility = 'public');
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS sync_project_visibility_trigger ON public.projects;
CREATE TRIGGER sync_project_visibility_trigger
BEFORE INSERT OR UPDATE OF visibility ON public.projects
FOR EACH ROW EXECUTE FUNCTION public.sync_project_visibility();

CREATE OR REPLACE VIEW public.public_projects
WITH (security_invoker = on) AS
  SELECT
    p.id,
    p.name,
    p.description,
    p.slug,
    p.tech_stack,
    p.framework,
    p.allow_remix,
    p.remix_count,
    p.remix_of,
    p.published_at,
    p.updated_at,
    p.owner_id,
    pr.full_name AS owner_name,
    pr.avatar_url AS owner_avatar
  FROM public.projects p
  LEFT JOIN public.profiles pr ON pr.id = p.owner_id
  WHERE p.visibility = 'public' AND p.published_at IS NOT NULL;

GRANT SELECT ON public.public_projects TO anon, authenticated;
GRANT SELECT ON public.projects TO anon;

CREATE INDEX IF NOT EXISTS projects_public_published_idx ON public.projects (published_at DESC) WHERE visibility = 'public';