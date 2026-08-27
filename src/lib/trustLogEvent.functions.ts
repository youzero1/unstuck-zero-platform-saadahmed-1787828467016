import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { GENESIS_HASH, eventHash } from "@/lib/server/trustHash";
import { ALLOWED_EVENTS, MAX_PAYLOAD_BYTES } from "./trustLogEvent.server";
import { uuidRe } from "./validation.server";

const InputSchema = z.object({
  session_id: z.string(),
  event_type: z.string(),
  payload: z.record(z.string(), z.unknown()).optional(),
});

export const trustLogEvent = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => InputSchema.parse(input))
  .handler(async ({ data }) => {
    const authHeader = getRequestHeader("Authorization") ?? "";
    if (!authHeader.startsWith("Bearer ")) throw new Error("Unauthorized");

    const authClient = createClient(process.env['SUPABASE_URL']!, process.env['SUPABASE_ANON_KEY']!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: claimsData, error: claimsError } = await authClient.auth.getClaims(
      authHeader.replace("Bearer ", ""),
    );
    if (claimsError || !claimsData?.claims?.sub) throw new Error("Unauthorized");
    const userId = claimsData.claims.sub as string;

    const sessionId = data.session_id;
    const eventType = data.event_type;
    const payload = data.payload ?? {};

    if (!uuidRe.test(sessionId)) throw new Error("session_id must be a UUID");
    if (!ALLOWED_EVENTS.has(eventType)) throw new Error(`Unsupported event_type: ${eventType}`);
    if (typeof payload !== "object" || Array.isArray(payload)) {
      throw new Error("payload must be an object");
    }
    if (JSON.stringify(payload).length > MAX_PAYLOAD_BYTES) {
      throw new Error("payload too large");
    }

    const admin = createClient(process.env['SUPABASE_URL']!, process.env['SUPABASE_SERVICE_ROLE_KEY']!);

    // Caller must be a participant on this session's work pack.
    const { data: pack, error: packError } = await admin
      .from("work_packs")
      .select("id, client_id, developer_id")
      .eq("session_id", sessionId)
      .maybeSingle();

    if (packError) throw new Error(packError.message);
    if (!pack) throw new Error("No work pack exists for this session");

    const isClient = pack.client_id === userId;
    const isDeveloper = pack.developer_id === userId;
    if (!isClient && !isDeveloper) throw new Error("Forbidden");

    // A receipt freezes the record.
    const { data: existingReceipt } = await admin
      .from("verification_receipts")
      .select("public_id")
      .eq("session_id", sessionId)
      .maybeSingle();
    if (existingReceipt) throw new Error("Work record is sealed by a receipt");

    // Append with an optimistic retry on the (session_id, seq) unique constraint.
    for (let attempt = 0; attempt < 5; attempt++) {
      const { data: last } = await admin
        .from("audit_events")
        .select("seq, event_hash")
        .eq("session_id", sessionId)
        .order("seq", { ascending: false })
        .limit(1)
        .maybeSingle();

      const seq = (last?.seq ?? 0) + 1;
      const prevHash = last?.event_hash ?? GENESIS_HASH;
      const hash = await eventHash({ seq, session_id: sessionId, event_type: eventType, payload, prev_hash: prevHash });

      const { data: inserted, error: insertError } = await admin
        .from("audit_events")
        .insert({
          session_id: sessionId,
          work_pack_id: pack.id,
          seq,
          actor_id: userId,
          actor_role: isClient ? "client" : "developer",
          event_type: eventType,
          payload,
          prev_hash: prevHash,
          event_hash: hash,
        })
        .select("id, seq, event_type, event_hash, created_at")
        .single();

      if (!insertError) return { event: inserted };
      if (insertError.code !== "23505") throw new Error(insertError.message);
    }

    throw new Error("Could not append event, please retry");
  });
