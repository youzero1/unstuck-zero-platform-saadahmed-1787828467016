import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

const InputSchema = z.object({
  project_id: z.string(),
  description: z.string(),
  user_id: z.string().optional(),
});

export const generateSchema = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => InputSchema.parse(input))
  .handler(async ({ data }) => {
    const { project_id, description } = data;

    const ANTHROPIC_API_KEY = process.env['ANTHROPIC_API_KEY'];
    if (!ANTHROPIC_API_KEY) throw new Error('ANTHROPIC_API_KEY not configured');

    const supabase = createClient(
      process.env['SUPABASE_URL']!,
      process.env['SUPABASE_SERVICE_ROLE_KEY']!
    );

    const { data: db, error: dbError } = await supabase
      .from('project_databases')
      .select('*')
      .eq('project_id', project_id)
      .eq('status', 'ready')
      .single();

    if (dbError || !db) throw new Error('No ready database found for this project');

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-5-20250929',
        max_tokens: 4096,
        system: `You are a Supabase SQL expert. Generate PostgreSQL SQL for Supabase based on the user's data model description.

Rules:
- Use UUID primary keys with gen_random_uuid()
- Add created_at TIMESTAMPTZ DEFAULT now() to every table
- Add updated_at TIMESTAMPTZ DEFAULT now() to tables that need it
- Enable RLS on every table
- Create sensible RLS policies (usually auth.uid() = user_id for user-owned data)
- Add appropriate indexes for foreign keys and commonly queried columns
- Use proper data types (TEXT, INTEGER, BOOLEAN, JSONB, TIMESTAMPTZ, etc.)
- Add NOT NULL constraints where appropriate
- Add foreign key references with ON DELETE CASCADE where it makes sense
- Include helpful comments

Output ONLY valid SQL. No markdown fences, no explanation text. Just pure SQL that can be executed directly.`,
        messages: [{ role: 'user', content: `Generate a complete Supabase database schema for: ${description}` }],
      }),
    });

    if (!response.ok) throw new Error(`Claude API error: ${response.status}`);

    const result = await response.json();
    const sql = result.content[0].text;

    const MGMT_TOKEN = process.env['SB_MGMT_TOKEN'];
    if (!MGMT_TOKEN) throw new Error('SB_MGMT_TOKEN not configured');

    const execRes = await fetch(`https://api.supabase.com/v1/projects/${(db as any).supabase_project_ref}/database/query`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${MGMT_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query: sql }),
    });

    if (!execRes.ok) {
      const errText = await execRes.text();
      console.error('SQL execution failed:', errText);
      throw new Error('SQL execution failed: ' + errText);
    }

    const tablesRes = await fetch(`https://api.supabase.com/v1/projects/${(db as any).supabase_project_ref}/database/query`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${MGMT_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: `SELECT table_name, column_name, data_type, is_nullable, column_default 
                FROM information_schema.columns 
                WHERE table_schema = 'public' 
                AND table_name NOT IN ('project_databases')
                ORDER BY table_name, ordinal_position`
      }),
    });

    let schema: any[] = [];
    if (tablesRes.ok) {
      schema = await tablesRes.json();
    }

    return {
      success: true,
      sql,
      schema,
      tables: [...new Set(schema.map((r: any) => r.table_name))],
    };
  });
