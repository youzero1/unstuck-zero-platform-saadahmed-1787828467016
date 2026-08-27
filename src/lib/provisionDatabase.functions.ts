import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { MGMT_API, generatePassword } from "./provisionDatabase.server";

const InputSchema = z.object({
  project_id: z.string(),
  project_name: z.string().optional(),
  user_id: z.string(),
});

export const provisionDatabase = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => InputSchema.parse(input))
  .handler(async ({ data }) => {
    const { project_id, project_name, user_id } = data;

    const MGMT_TOKEN = process.env['SB_MGMT_TOKEN'];
    if (!MGMT_TOKEN) throw new Error('SB_MGMT_TOKEN not configured');

    const supabase = createClient(
      process.env['SUPABASE_URL']!,
      process.env['SUPABASE_SERVICE_ROLE_KEY']!
    );

    const { data: existing } = await supabase
      .from('project_databases')
      .select('id, status, supabase_url, anon_key, supabase_project_ref')
      .eq('project_id', project_id)
      .maybeSingle();

    if (existing) {
      if ((existing as any).status === 'provisioning') {
        const statusRes = await fetch(`${MGMT_API}/projects/${(existing as any).supabase_project_ref}`, {
          headers: { 'Authorization': `Bearer ${MGMT_TOKEN}` },
        });
        if (statusRes.ok) {
          const proj = await statusRes.json();
          if (proj.status === 'ACTIVE_HEALTHY') {
            const keysRes = await fetch(`${MGMT_API}/projects/${(existing as any).supabase_project_ref}/api-keys`, {
              headers: { 'Authorization': `Bearer ${MGMT_TOKEN}` },
            });
            if (keysRes.ok) {
              const keys = await keysRes.json();
              const anonKey = keys.find((k: any) => k.name === 'anon')?.api_key || '';
              const serviceKey = keys.find((k: any) => k.name === 'service_role')?.api_key || '';
              const projectUrl = `https://${(existing as any).supabase_project_ref}.supabase.co`;

              await supabase
                .from('project_databases')
                .update({ status: 'ready', anon_key: anonKey, service_role_key: serviceKey, supabase_url: projectUrl })
                .eq('id', (existing as any).id);

              return {
                status: 'ready',
                supabase_url: projectUrl,
                anon_key: anonKey,
                project_ref: (existing as any).supabase_project_ref,
              };
            }
          }
        }
        return {
          status: 'provisioning',
          project_ref: (existing as any).supabase_project_ref,
        };
      }

      return {
        status: (existing as any).status,
        supabase_url: (existing as any).supabase_url,
        anon_key: (existing as any).anon_key,
        project_ref: (existing as any).supabase_project_ref,
      };
    }

    const orgRes = await fetch(`${MGMT_API}/organizations`, {
      headers: { 'Authorization': `Bearer ${MGMT_TOKEN}` },
    });
    if (!orgRes.ok) throw new Error('Failed to fetch organizations');
    const orgs = await orgRes.json();
    if (!orgs.length) throw new Error('No organization found');
    const orgId = orgs[0].id;

    const dbPass = generatePassword();
    const safeName = (project_name || 'app').toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 30);
    const uniqueName = `summon-${safeName}-${Date.now().toString(36)}`;

    const createRes = await fetch(`${MGMT_API}/projects`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${MGMT_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: uniqueName,
        organization_id: orgId,
        region: 'us-east-1',
        db_pass: dbPass,
        plan: 'free',
      }),
    });

    if (!createRes.ok) {
      const err = await createRes.text();
      console.error('Create project failed:', createRes.status, err);
      throw new Error(`Failed to create project: ${err}`);
    }

    const newProject = await createRes.json();
    const projectRef = newProject.id;
    const projectUrl = `https://${projectRef}.supabase.co`;

    await supabase.from('project_databases').insert({
      project_id,
      user_id,
      supabase_project_ref: projectRef,
      supabase_url: projectUrl,
      anon_key: 'pending',
      service_role_key: 'pending',
      db_password: dbPass,
      status: 'provisioning',
      region: 'us-east-1',
    });

    return {
      status: 'provisioning',
      project_ref: projectRef,
      supabase_url: projectUrl,
    };
  });
