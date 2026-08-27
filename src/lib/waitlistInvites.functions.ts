import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const ListSchema = z.object({
  search: z.string().max(120).optional(),
  limit: z.number().min(1).max(200).optional(),
});

async function assertAdmin(context: { supabase: any; userId: string }) {
  const { data } = await context.supabase
    .from("profiles")
    .select("role")
    .eq("id", context.userId)
    .maybeSingle();
  if (data?.role !== "admin") throw new Error("Forbidden");
}

/**
 * Legacy waitlist rows have no account attached. Admins list them here so they
 * can send an invite link that turns a row into a real early access account.
 */
export const listWaitlistInvites = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => ListSchema.parse(input ?? {}))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    let q = supabaseAdmin
      .from("waitlist")
      .select("id, email, full_name, role, position, created_at")
      .order("position", { ascending: true })
      .limit(data.limit ?? 100);

    if (data.search) q = q.ilike("email", `%${data.search}%`);

    const { data: rows, error } = await q;
    if (error) throw error;

    const { data: profiles } = await supabaseAdmin.from("profiles").select("email");
    const claimed = new Set(
      ((profiles ?? []) as Array<{ email: string | null }>)
        .map((p) => (p.email ?? "").toLowerCase())
        .filter(Boolean)
    );

    return (rows ?? []).map((r: any) => ({
      ...r,
      hasAccount: claimed.has((r.email ?? "").toLowerCase()),
    }));
  });
