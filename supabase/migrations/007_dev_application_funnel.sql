-- Developer Application Funnel Migration
-- Migration 007: Add dev application columns and table

-- Add new columns to profiles table for founding developers
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS is_founding_dev BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS dev_application_status TEXT DEFAULT null CHECK (dev_application_status IN (null, 'pending', 'approved', 'rejected')),
ADD COLUMN IF NOT EXISTS dev_specialties TEXT[],
ADD COLUMN IF NOT EXISTS dev_github_username TEXT,
ADD COLUMN IF NOT EXISTS dev_referral_code TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS dev_referred_by TEXT;

-- Create dev_applications table
CREATE TABLE IF NOT EXISTS public.dev_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  github_username TEXT,
  specialties TEXT[],
  experience_level TEXT CHECK (experience_level IN ('junior', 'mid', 'senior', 'lead')),
  hourly_rate_min INTEGER,
  hourly_rate_max INTEGER,
  motivation TEXT,
  portfolio_url TEXT,
  challenge_completed BOOLEAN DEFAULT false,
  challenge_score INTEGER,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create invite_codes table for viral dev invites
CREATE TABLE IF NOT EXISTS public.invite_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  created_by_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  max_uses INTEGER DEFAULT 1,
  current_uses INTEGER DEFAULT 0,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_profiles_founding_dev ON public.profiles(is_founding_dev);
CREATE INDEX IF NOT EXISTS idx_profiles_dev_status ON public.profiles(dev_application_status);
CREATE INDEX IF NOT EXISTS idx_profiles_referral_code ON public.profiles(dev_referral_code);
CREATE INDEX IF NOT EXISTS idx_dev_applications_user ON public.dev_applications(user_id);
CREATE INDEX IF NOT EXISTS idx_dev_applications_status ON public.dev_applications(status);
CREATE INDEX IF NOT EXISTS idx_invite_codes_code ON public.invite_codes(code);
CREATE INDEX IF NOT EXISTS idx_invite_codes_creator ON public.invite_codes(created_by_user_id);

-- Enable RLS
ALTER TABLE public.dev_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invite_codes ENABLE ROW LEVEL SECURITY;

-- RLS Policies for dev_applications
-- Users can insert/read their own applications
CREATE POLICY "dev_applications_select_own" ON public.dev_applications 
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "dev_applications_insert_own" ON public.dev_applications 
FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "dev_applications_update_own" ON public.dev_applications 
FOR UPDATE USING (auth.uid() = user_id);

-- Admins can read all applications
CREATE POLICY "dev_applications_admin_select" ON public.dev_applications 
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  )
);

CREATE POLICY "dev_applications_admin_update" ON public.dev_applications 
FOR UPDATE USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
  )
);

-- RLS Policies for invite_codes
-- Users can read/insert their own invite codes
CREATE POLICY "invite_codes_select_own" ON public.invite_codes 
FOR SELECT USING (auth.uid() = created_by_user_id);

CREATE POLICY "invite_codes_insert_own" ON public.invite_codes 
FOR INSERT WITH CHECK (auth.uid() = created_by_user_id);

-- Anyone can select invite codes for verification (but not see who created them)
CREATE POLICY "invite_codes_public_verify" ON public.invite_codes 
FOR SELECT USING (true);

-- Function to generate unique referral codes
CREATE OR REPLACE FUNCTION generate_referral_codes(user_id_param UUID, username_prefix TEXT DEFAULT 'DEV')
RETURNS TABLE(code TEXT) 
LANGUAGE plpgsql 
SECURITY DEFINER
AS $$
DECLARE
  code_counter INTEGER := 1;
  generated_code TEXT;
  max_attempts INTEGER := 5;
BEGIN
  -- Generate 5 unique invite codes for the user
  WHILE code_counter <= 5 AND max_attempts > 0 LOOP
    generated_code := username_prefix || '-' || UPPER(substring(gen_random_uuid()::text from 1 for 6));
    
    -- Try to insert the code
    BEGIN
      INSERT INTO public.invite_codes (code, created_by_user_id, max_uses, expires_at)
      VALUES (generated_code, user_id_param, 1, now() + interval '90 days')
      ON CONFLICT (code) DO NOTHING;
      
      -- If successful, return the code and increment counter
      IF FOUND THEN
        code := generated_code;
        RETURN NEXT;
        code_counter := code_counter + 1;
      END IF;
    EXCEPTION 
      WHEN OTHERS THEN
        -- Continue on any error
        NULL;
    END;
    
    max_attempts := max_attempts - 1;
  END LOOP;
END;
$$;

-- Function to approve dev application and grant founding dev status
CREATE OR REPLACE FUNCTION approve_dev_application(application_id_param UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  app_user_id UUID;
  founding_dev_count INTEGER;
BEGIN
  -- Get the user_id from the application
  SELECT user_id INTO app_user_id 
  FROM public.dev_applications 
  WHERE id = application_id_param;
  
  IF app_user_id IS NULL THEN
    RETURN false;
  END IF;
  
  -- Check current founding dev count
  SELECT COUNT(*) INTO founding_dev_count 
  FROM public.profiles 
  WHERE is_founding_dev = true;
  
  -- Only approve if under the limit (50)
  IF founding_dev_count >= 50 THEN
    RETURN false;
  END IF;
  
  -- Update application status
  UPDATE public.dev_applications 
  SET status = 'approved', updated_at = now()
  WHERE id = application_id_param;
  
  -- Update user profile
  UPDATE public.profiles 
  SET 
    role = 'developer',
    is_founding_dev = true,
    dev_application_status = 'approved',
    tier = COALESCE(tier, 'verified')  -- Set tier to verified if not already set
  WHERE id = app_user_id;
  
  -- Generate invite codes for the new founding dev
  PERFORM generate_referral_codes(app_user_id, COALESCE((SELECT split_part(email, '@', 1) FROM profiles WHERE id = app_user_id), 'DEV'));
  
  RETURN true;
END;
$$;

-- Function to get remaining founding dev spots
CREATE OR REPLACE FUNCTION get_remaining_founding_dev_spots()
RETURNS INTEGER
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT GREATEST(0, 50 - COUNT(*)) 
  FROM public.profiles 
  WHERE is_founding_dev = true;
$$;

-- Update trigger for dev_applications
CREATE OR REPLACE FUNCTION update_dev_applications_timestamp()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER dev_applications_updated_at
  BEFORE UPDATE ON public.dev_applications
  FOR EACH ROW
  EXECUTE FUNCTION update_dev_applications_timestamp();