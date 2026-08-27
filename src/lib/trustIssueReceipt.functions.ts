import { createServerFn } from "@tanstack/react-start";
import { uuidRe } from "./validation.server";
import { getRequestHeader } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { GENESIS_HASH, eventHash, receiptRoot, shortPublicId } from "@/lib/server/trustHash";

const InputSchema = z.object({
  session_id: z.string(),
});



export const trustIssueReceipt = createServerFn({ method: "POST" })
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
    if (!uuidRe.test(sessionId)) throw new Error("session_id must be a UUID");

    const admin = createClient(process.env['SUPABASE_URL']!, process.env['SUPABASE_SERVICE_ROLE_KEY']!);

    const { data: pack, error: packError } = await admin
      .from("work_packs")
      .select("id, client_id, developer_id, terms_hash")
      .eq("session_id", sessionId)
      .maybeSingle();
    if (packError) throw new Error(packError.message);
    if (!pack) throw new Error("No work pack exists for this session");
    if (pack.client_id !== userId && pack.developer_id !== userId) throw new Error("Forbidden");

    const { data: existing } = await admin
      .from("verification_receipts")
      .select("public_id, root_hash, event_count, issued_at")
      .eq("session_id", sessionId)
      .maybeSingle();
    if (existing) return { receipt: existing, already_issued: true };

    const { data: events, error: eventsError } = await admin
      .from("audit_events")
      .select("seq, event_type, payload, prev_hash, event_hash, created_at")
      .eq("session_id", sessionId)
      .order("seq", { ascending: true });
    if (eventsError) throw new Error(eventsError.message);
    if (!events || events.length === 0) throw new Error("No work record to certify yet");

    // Verify chain continuity before certifying anything.
    let prev = GENESIS_HASH;
    for (let i = 0; i < events.length; i++) {
      const e = events[i]!;
      if (e.seq !== i + 1) throw new Error(`Chain gap at position ${i + 1}`);
      if (e.prev_hash !== prev) throw new Error(`Broken chain link at seq ${e.seq}`);
      const recomputed = await eventHash({
        seq: e.seq,
        session_id: sessionId,
        event_type: e.event_type,
        payload: e.payload,
        prev_hash: e.prev_hash,
      });
      if (recomputed !== e.event_hash) throw new Error(`Hash mismatch at seq ${e.seq}`);
      prev = e.event_hash;
    }

    const root = await receiptRoot(pack.terms_hash ?? "", events.map((e) => e.event_hash));

    const { data: receipt, error: receiptError } = await admin
      .from("verification_receipts")
      .insert({
        session_id: sessionId,
        work_pack_id: pack.id,
        public_id: shortPublicId(),
        root_hash: root,
        terms_hash: pack.terms_hash ?? "",
        event_count: events.length,
        first_event_at: events[0]!.created_at,
        last_event_at: events[events.length - 1]!.created_at,
      })
      .select("public_id, root_hash, event_count, issued_at")
      .single();

    if (receiptError) throw new Error(receiptError.message);

    await admin.from("work_packs").update({ status: "certified" }).eq("id", pack.id);

    return { receipt };
  });
