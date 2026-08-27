-- Anti-cheat columns on challenge_attempts
ALTER TABLE challenge_attempts
  ADD COLUMN IF NOT EXISTS paste_count integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS focus_lost_count integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS keystroke_metadata jsonb,
  ADD COLUMN IF NOT EXISTS flagged boolean DEFAULT false;

-- Credit packages
CREATE TABLE IF NOT EXISTS credit_packages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  credits integer NOT NULL,
  price_cents integer NOT NULL,
  popular boolean DEFAULT false,
  active boolean DEFAULT true
);

INSERT INTO credit_packages (name, credits, price_cents, popular) VALUES
  ('Starter Pack', 100, 800, false),
  ('Builder Pack', 300, 2000, true),
  ('Power Pack', 1000, 5000, false),
  ('Mega Pack', 3000, 12000, false)
ON CONFLICT DO NOTHING;

-- Subscriptions
CREATE TABLE IF NOT EXISTS subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  plan text NOT NULL DEFAULT 'free' CHECK (plan IN ('free','pro','team','enterprise')),
  credits_monthly integer NOT NULL DEFAULT 50,
  credits_remaining integer NOT NULL DEFAULT 50,
  byok_enabled boolean DEFAULT false,
  anthropic_key_encrypted text,
  stripe_customer_id text,
  stripe_subscription_id text,
  current_period_start timestamptz DEFAULT now(),
  current_period_end timestamptz DEFAULT (now() + interval '30 days'),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','cancelled','past_due')),
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own subscription" ON subscriptions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own subscription" ON subscriptions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own subscription" ON subscriptions FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Credit transactions
CREATE TABLE IF NOT EXISTS credit_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  amount integer NOT NULL,
  type text NOT NULL CHECK (type IN ('subscription','purchase','dev_session','refund','deploy','app_store')),
  reference_id uuid,
  description text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE credit_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own transactions" ON credit_transactions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own transactions" ON credit_transactions FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Dev earnings
CREATE TABLE IF NOT EXISTS dev_earnings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  developer_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  help_request_id uuid,
  credits_earned integer NOT NULL,
  platform_fee_credits integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','cancelled')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE dev_earnings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Devs can view own earnings" ON dev_earnings FOR SELECT USING (auth.uid() = developer_id);
