-- Add design_config column to projects for storing design phase preferences
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS design_config jsonb DEFAULT null;
