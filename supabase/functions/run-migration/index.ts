import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

serve(async () => {
  try {
    const { Client } = await import("https://deno.land/x/postgres@v0.19.3/mod.ts");
    
    const client = new Client({
      hostname: "db.gvfmzkqauusmunclnxur.supabase.co",
      port: 5432,
      user: "postgres",
      password: "SummonDev2026!",
      database: "postgres",
      tls: { enabled: true, enforce: false },
    });
    
    await client.connect();

    const results: string[] = [];

    // Check if dev_earnings has dev_id column
    const { rows } = await client.queryArray(`
      SELECT column_name FROM information_schema.columns 
      WHERE table_name = 'dev_earnings' AND table_schema = 'public'
    `);
    const cols = rows.map(r => r[0]);
    results.push(`dev_earnings columns: ${cols.join(', ')}`);

    if (!cols.includes('dev_id')) {
      // Drop and recreate dev_earnings
      await client.queryArray(`DROP TABLE IF EXISTS dev_earnings CASCADE`);
      await client.queryArray(`
        CREATE TABLE dev_earnings (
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
        )
      `);
      await client.queryArray(`CREATE INDEX IF NOT EXISTS idx_dev_earnings_dev ON dev_earnings(dev_id)`);
      await client.queryArray(`ALTER TABLE dev_earnings ENABLE ROW LEVEL SECURITY`);
      results.push("Recreated dev_earnings with dev_id");
    }

    // Now create RLS policies for dev_earnings
    const policies = [
      `DROP POLICY IF EXISTS "dev_earnings_select" ON dev_earnings`,
      `CREATE POLICY "dev_earnings_select" ON dev_earnings FOR SELECT USING (auth.uid() = dev_id)`,
      `DROP POLICY IF EXISTS "dev_earnings_insert" ON dev_earnings`,
      `CREATE POLICY "dev_earnings_insert" ON dev_earnings FOR INSERT WITH CHECK (auth.uid() = dev_id)`,
    ];
    for (const p of policies) {
      try { await client.queryArray(p); results.push(`OK: ${p.substring(0, 50)}`); }
      catch (e: any) { results.push(`SKIP: ${p.substring(0, 50)}, ${e.message}`); }
    }

    await client.end();
    
    return new Response(JSON.stringify({ success: true, results }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message, stack: err.stack }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
