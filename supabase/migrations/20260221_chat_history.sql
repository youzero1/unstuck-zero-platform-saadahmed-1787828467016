-- Add chat_history column to projects for message persistence
ALTER TABLE projects ADD COLUMN IF NOT EXISTS chat_history jsonb DEFAULT '[]'::jsonb;
