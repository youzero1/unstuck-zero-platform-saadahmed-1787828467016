import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const RedeemSchema = z.object({ code: z.string().min(1).max(64) });

/**
 * Turns a valid invite or promo code into instant early access for the signed
 * in person. Without a code they simply stay pending until an admin approves.
 */
export const redeemAccessCode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => RedeemSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const code = data.code.trim().toUpperCase();

    const { data: row } = await supabaseAdmin
      .from("invite_codes")
      .select("id, audience, max_uses, current_uses, expires_at, active")
      .eq("code", code)
      .maybeSingle();

    if (!row || !row.active) return { ok: false, reason: "That code isn't recognised." };
    if (row.expires_at && new Date(row.expires_at).getTime() < Date.now()) {
      return { ok: false, reason: "That code has expired." };
    }
    if (row.max_uses !== null && (row.current_uses ?? 0) >= row.max_uses) {
      return { ok: false, reason: "That code has reached its limit." };
    }

    await supabaseAdmin
      .from("profiles")
      .update({
        access_status: "approved",
        access_approved_at: new Date().toISOString(),
        access_note: `Auto-approved with code ${code}`,
      } as never)
      .eq("id", context.userId);

    await supabaseAdmin
      .from("invite_codes")
      .update({ current_uses: (row.current_uses ?? 0) + 1 })
      .eq("id", row.id);

    return { ok: true, reason: "" };
  });
