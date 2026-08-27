import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

const InputSchema = z.object({
  helpRequestId: z.string(),
});

export const cancelRequest = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => InputSchema.parse(input))
  .handler(async ({ data }) => {
    const supabase = createClient(
      process.env['SUPABASE_URL']!,
      process.env['SUPABASE_SERVICE_ROLE_KEY']!
    );

    const { error } = await supabase
      .from("help_requests")
      .update({ status: "cancelled" })
      .eq("id", data.helpRequestId)
      .in("status", ["pending", "matched"]);

    if (error) throw error;

    return { success: true };
  });
