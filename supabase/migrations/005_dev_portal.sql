-- Dev Portal: add specialties and avg_response_time to profiles
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS specialties text[] DEFAULT ARRAY[]::text[];
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS avg_response_time integer DEFAULT 0;
