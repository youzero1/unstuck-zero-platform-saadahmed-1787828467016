-- Payment System: job_sessions, dev_earnings, disputes, dev_strikes, tier system
-- Run against Supabase project: gvfmzkqauusmunclnxur

-- ============================================================
-- 1. ENUMS
-- ============================================================

DO $$ BEGIN
  CREATE TYPE job_session_status AS ENUM ('active','pending_approval','revision','approved','disputed','cancelled','auto_approved');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE earning_status AS ENUM ('pending','available','paid_out','refunded');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE dispute_resolution AS ENUM ('full_dev','partial','full_client','split');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE strike_reason AS ENUM ('no_show','dispute_lost');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE dev_tier AS ENUM ('verified','expert','elite');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ============================================================
-- 2. TABLES
-- ============================================================

CREATE TABLE IF NOT EXISTS job_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  help_request_id uuid REFERENCES help_requests(id) ON DELETE CASCADE,
  dev_id uuid REFERENCES profiles(id),
  client_id uuid REFERENCES profiles(id),
  status job_session_status NOT NULL DEFAULT 'active',
  job_type text NOT NULL DEFAULT 'bug', -- bug/feature/architecture/appstore
  tier dev_tier NOT NULL DEFAULT 'verified',
  credits_charged integer NOT NULL DEFAULT 0,
  platform_fee_credits integer NOT NULL DEFAULT 0,
  dev_earnings_credits integer NOT NULL DEFAULT 0,
  completion_summary text,
  revision_count integer NOT NULL DEFAULT 0,
  marked_complete_at timestamptz,
  auto_approve_at timestamptz,
  resolved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS dev_earnings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dev_id uuid NOT NULL REFERENCES profiles(id),
  job_session_id uuid REFERENCES job_sessions(id) ON DELETE SET NULL,
  amount_credits integer NOT NULL DEFAULT 0,
  amount_usd numeric(10,2) NOT NULL DEFAULT 0,
  status earning_status NOT NULL DEFAULT 'pending',
  available_at timestamptz,
  paid_out_at timestamptz,
  stripe_transfer_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS disputes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_session_id uuid NOT NULL REFERENCES job_sessions(id) ON DELETE CASCADE,
  opened_by uuid NOT NULL REFERENCES profiles(id),
  reason text NOT NULL,
  resolution dispute_resolution,
  resolved_by uuid REFERENCES profiles(id),
  resolved_at timestamptz,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS dev_strikes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dev_id uuid NOT NULL REFERENCES profiles(id),
  reason strike_reason NOT NULL,
  job_session_id uuid REFERENCES job_sessions(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============================================================
-- 3. ALTER PROFILES — add tier columns
-- ============================================================

DO $$ BEGIN
  ALTER TABLE profiles ADD COLUMN tier dev_tier NOT NULL DEFAULT 'verified';
EXCEPTION WHEN duplicate_column THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE profiles ADD COLUMN tier_locked boolean NOT NULL DEFAULT false;
EXCEPTION WHEN duplicate_column THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE profiles ADD COLUMN total_completed_jobs integer NOT NULL DEFAULT 0;
EXCEPTION WHEN duplicate_column THEN NULL;
END $$;

DO $$ BEGIN
  ALTER TABLE profiles ADD COLUMN avg_rating numeric(3,2) NOT NULL DEFAULT 0;
EXCEPTION WHEN duplicate_column THEN NULL;
END $$;

-- ============================================================
-- 4. INDEXES
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_job_sessions_dev ON job_sessions(dev_id);
CREATE INDEX IF NOT EXISTS idx_job_sessions_client ON job_sessions(client_id);
CREATE INDEX IF NOT EXISTS idx_job_sessions_status ON job_sessions(status);
CREATE INDEX IF NOT EXISTS idx_job_sessions_auto_approve ON job_sessions(auto_approve_at) WHERE status = 'pending_approval';
CREATE INDEX IF NOT EXISTS idx_dev_earnings_dev ON dev_earnings(dev_id);
CREATE INDEX IF NOT EXISTS idx_dev_strikes_dev ON dev_strikes(dev_id);

-- ============================================================
-- 5. RLS POLICIES
-- ============================================================

ALTER TABLE job_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE dev_earnings ENABLE ROW LEVEL SECURITY;
ALTER TABLE disputes ENABLE ROW LEVEL SECURITY;
ALTER TABLE dev_strikes ENABLE ROW LEVEL SECURITY;

-- job_sessions: dev and client can read their own
DROP POLICY IF EXISTS "job_sessions_select" ON job_sessions;
CREATE POLICY "job_sessions_select" ON job_sessions FOR SELECT
  USING (auth.uid() = dev_id OR auth.uid() = client_id);

DROP POLICY IF EXISTS "job_sessions_insert" ON job_sessions;
CREATE POLICY "job_sessions_insert" ON job_sessions FOR INSERT
  WITH CHECK (auth.uid() = client_id OR auth.uid() = dev_id);

DROP POLICY IF EXISTS "job_sessions_update" ON job_sessions;
CREATE POLICY "job_sessions_update" ON job_sessions FOR UPDATE
  USING (auth.uid() = dev_id OR auth.uid() = client_id);

-- dev_earnings: dev can read their own
DROP POLICY IF EXISTS "dev_earnings_select" ON dev_earnings;
CREATE POLICY "dev_earnings_select" ON dev_earnings FOR SELECT
  USING (auth.uid() = dev_id);

DROP POLICY IF EXISTS "dev_earnings_insert" ON dev_earnings;
CREATE POLICY "dev_earnings_insert" ON dev_earnings FOR INSERT
  WITH CHECK (auth.uid() = dev_id);

-- disputes: participants can read
DROP POLICY IF EXISTS "disputes_select" ON disputes;
CREATE POLICY "disputes_select" ON disputes FOR SELECT
  USING (auth.uid() = opened_by OR auth.uid() IN (
    SELECT dev_id FROM job_sessions WHERE id = job_session_id
    UNION SELECT client_id FROM job_sessions WHERE id = job_session_id
  ));

DROP POLICY IF EXISTS "disputes_insert" ON disputes;
CREATE POLICY "disputes_insert" ON disputes FOR INSERT
  WITH CHECK (auth.uid() = opened_by);

-- dev_strikes: dev can read their own
DROP POLICY IF EXISTS "dev_strikes_select" ON dev_strikes;
CREATE POLICY "dev_strikes_select" ON dev_strikes FOR SELECT
  USING (auth.uid() = dev_id);

-- ============================================================
-- 6. AUTO-APPROVE FUNCTION (for pg_cron)
-- ============================================================

CREATE OR REPLACE FUNCTION auto_approve_jobs()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  sess RECORD;
BEGIN
  FOR sess IN
    SELECT id, dev_id, dev_earnings_credits
    FROM job_sessions
    WHERE status = 'pending_approval'
      AND auto_approve_at IS NOT NULL
      AND auto_approve_at <= now()
  LOOP
    -- Update session
    UPDATE job_sessions
    SET status = 'auto_approved', resolved_at = now(), updated_at = now()
    WHERE id = sess.id;

    -- Make earnings available
    UPDATE dev_earnings
    SET status = 'available', available_at = now()
    WHERE job_session_id = sess.id AND status = 'pending';

    -- Increment dev completed jobs
    UPDATE profiles
    SET total_completed_jobs = total_completed_jobs + 1
    WHERE id = sess.dev_id;
  END LOOP;
END;
$$;

-- Updated_at trigger
CREATE OR REPLACE FUNCTION update_job_session_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS job_sessions_updated_at ON job_sessions;
CREATE TRIGGER job_sessions_updated_at
  BEFORE UPDATE ON job_sessions
  FOR EACH ROW
  EXECUTE FUNCTION update_job_session_timestamp();
