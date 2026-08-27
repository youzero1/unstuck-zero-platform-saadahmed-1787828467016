import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const schema = z.object({ orgId: z.string().uuid() });

export interface PartnerMemberReportRow {
  userId: string;
  name: string;
  email: string;
  role: string;
  cohort: string | null;
  status: string;
  creditCap: number | null;
  sessionsDelivered: number;
  creditsSpent: number;
  tracksCompleted: number;
  joinedAt: string;
}

export interface PartnerReport {
  orgName: string;
  fundingModel: string;
  creditPool: number;
  totals: { members: number; sessions: number; creditsSpent: number; cohorts: number };
  members: PartnerMemberReportRow[];
}

/**
 * Roster, sessions delivered and spend for a partner organisation.
 * Only an active admin of that organisation can read it.
 */
export const getPartnerReport = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => schema.parse(input))
  .handler(async ({ data, context }): Promise<PartnerReport> => {
    const { supabase, userId } = context;

    const { data: me, error: meError } = await supabase
      .from("partner_members" as any)
      .select("member_role, status")
      .eq("org_id", data.orgId)
      .eq("user_id", userId)
      .maybeSingle();
    if (meError) throw new Error("Could not verify your access to this organisation.");
    if (!me || (me as any).member_role !== "admin" || (me as any).status !== "active") {
      throw new Error("Forbidden");
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: org } = await supabaseAdmin
      .from("partner_orgs" as any)
      .select("name, funding_model, credit_pool")
      .eq("id", data.orgId)
      .maybeSingle();

    const { data: members } = await supabaseAdmin
      .from("partner_members" as any)
      .select("user_id, member_role, status, credit_cap, created_at")
      .eq("org_id", data.orgId)
      .neq("status", "removed");

    const rows = (members || []) as any[];
    const ids = rows.map((m) => m.user_id);

    const [{ data: profiles }, { data: sessions }, { data: cohortRows }, { count: cohortCount }] = await Promise.all([
      ids.length
        ? supabaseAdmin.from("profiles").select("id, full_name, email, academy_tracks_completed").in("id", ids)
        : Promise.resolve({ data: [] as any[] } as any),
      ids.length
        ? supabaseAdmin.from("job_sessions").select("client_id, credits_charged, status").in("client_id", ids)
        : Promise.resolve({ data: [] as any[] } as any),
      ids.length
        ? supabaseAdmin
            .from("cohort_members" as any)
            .select("user_id, partner_cohorts(name)")
            .eq("org_id", data.orgId)
        : Promise.resolve({ data: [] as any[] } as any),
      supabaseAdmin.from("partner_cohorts" as any).select("id", { count: "exact", head: true }).eq("org_id", data.orgId),
    ]);

    const profileById = new Map((profiles || []).map((p: any) => [p.id, p]));
    const cohortByUser = new Map(
      ((cohortRows || []) as any[]).map((c) => [c.user_id, c.partner_cohorts?.name ?? null]),
    );

    const spendByUser = new Map<string, { sessions: number; credits: number }>();
    for (const s of ((sessions || []) as any[])) {
      if (s.status === "cancelled") continue;
      const current = spendByUser.get(s.client_id) || { sessions: 0, credits: 0 };
      current.sessions += 1;
      current.credits += s.credits_charged || 0;
      spendByUser.set(s.client_id, current);
    }

    const memberRows: PartnerMemberReportRow[] = rows.map((m) => {
      const p: any = profileById.get(m.user_id) || {};
      const spend = spendByUser.get(m.user_id) || { sessions: 0, credits: 0 };
      return {
        userId: m.user_id,
        name: p.full_name || "Unnamed member",
        email: p.email || "",
        role: m.member_role,
        cohort: cohortByUser.get(m.user_id) ?? null,
        status: m.status,
        creditCap: m.credit_cap,
        sessionsDelivered: spend.sessions,
        creditsSpent: spend.credits,
        tracksCompleted: (p.academy_tracks_completed || []).length,
        joinedAt: m.created_at,
      };
    });

    return {
      orgName: (org as any)?.name ?? "Your organisation",
      fundingModel: (org as any)?.funding_model ?? "pooled",
      creditPool: (org as any)?.credit_pool ?? 0,
      totals: {
        members: memberRows.length,
        sessions: memberRows.reduce((n, m) => n + m.sessionsDelivered, 0),
        creditsSpent: memberRows.reduce((n, m) => n + m.creditsSpent, 0),
        cohorts: cohortCount ?? 0,
      },
      members: memberRows,
    };
  });
