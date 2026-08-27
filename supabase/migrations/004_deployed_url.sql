-- Add deployed_url column to projects
ALTER TABLE projects ADD COLUMN IF NOT EXISTS deployed_url TEXT;
