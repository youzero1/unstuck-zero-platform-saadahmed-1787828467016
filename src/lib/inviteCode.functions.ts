import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const ValidateSchema = z.object({
  code: z.string().min(1).max(64),
  audience: z.enum(["builder", "developer"]).optional(),
});

const ConsumeSchema = z.object({
  code: z.string().min(1).max(64),
});

function normalize(code: string) {
  return code.trim().toUpperCase();
}

/**
 * Checks an invite or promo code without exposing the code table to the browser.
 * Returns only a boolean plus a friendly reason.
 */
export const validateInviteCode = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => ValidateSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const code = normalize(data.code);
    const audience = data.audience ?? "builder";

    const { data: row } = await supabaseAdmin
      .from("invite_codes")
      .select("code, audience, max_uses, current_uses, expires_at, active")
      .eq("code", code)
      .maybeSingle();

    if (!row || !row.active) {
      return { valid: false, reason: "That code isn't recognised." };
    }
    if (row.audience !== "any" && row.audience !== audience) {
      return { valid: false, reason: "That code is for a different kind of account." };
    }
    if (row.expires_at && new Date(row.expires_at).getTime() < Date.now()) {
      return { valid: false, reason: "That code has expired." };
    }
    if (row.max_uses !== null && row.current_uses >= row.max_uses) {
      return { valid: false, reason: "That code has reached its limit." };
    }
    return { valid: true, reason: "" };
  });

/**
 * Marks a code as used once an account has actually been created.
 */
export const consumeInviteCode = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => ConsumeSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const code = normalize(data.code);

    const { data: row } = await supabaseAdmin
      .from("invite_codes")
      .select("id, current_uses")
      .eq("code", code)
      .maybeSingle();

    if (!row) return { ok: false };

    await supabaseAdmin
      .from("invite_codes")
      .update({ current_uses: (row.current_uses ?? 0) + 1 })
      .eq("id", row.id);

    return { ok: true };
  });
