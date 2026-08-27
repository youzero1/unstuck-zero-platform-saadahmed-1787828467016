import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { GENESIS_HASH, eventHash, receiptRoot } from "@/lib/server/trustHash";

const InputSchema = z.object({
  public_id: z.string(),
});

// Public endpoint: no JWT required. Returns only redacted, non-sensitive facts.
export const trustVerifyReceipt = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => InputSchema.parse(input))
  .handler(async ({ data }) => {
    const raw = data.public_id;
    const publicId = raw.trim().toUpperCase();
    if (!/^[A-Z0-9-]{4,32}$/.test(publicId)) throw new Error("Invalid receipt ID");

    const admin = createClient(process.env['SUPABASE_URL']!, process.env['SUPABASE_SERVICE_ROLE_KEY']!);

    const { data: receipt, error } = await admin
      .from("verification_receipts")
      .select("public_id, session_id, root_hash, terms_hash, event_count, first_event_at, last_event_at, issued_at")
      .eq("public_id", publicId)
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!receipt) return { found: false };

    const { data: events } = await admin
      .from("audit_events")
      .select("seq, event_type, payload, prev_hash, event_hash, created_at")
      .eq("session_id", receipt.session_id)
      .order("seq", { ascending: true });

    const list = events ?? [];

    let chainIntact = list.length === receipt.event_count;
    let prev = GENESIS_HASH;
    for (let i = 0; i < list.length && chainIntact; i++) {
      const e = list[i]!;
      if (e.seq !== i + 1 || e.prev_hash !== prev) {
        chainIntact = false;
        break;
      }
      const recomputed = await eventHash({
        seq: e.seq,
        session_id: receipt.session_id,
        event_type: e.event_type,
        payload: e.payload,
        prev_hash: e.prev_hash,
      });
      if (recomputed !== e.event_hash) {
        chainIntact = false;
        break;
      }
      prev = e.event_hash;
    }

    const recomputedRoot = await receiptRoot(receipt.terms_hash ?? "", list.map((e) => e.event_hash));
    const rootMatches = recomputedRoot === receipt.root_hash;

    return {
      found: true,
      valid: chainIntact && rootMatches,
      chain_intact: chainIntact,
      root_matches: rootMatches,
      receipt: {
        public_id: receipt.public_id,
        root_hash: receipt.root_hash,
        terms_hash: receipt.terms_hash,
        event_count: receipt.event_count,
        first_event_at: receipt.first_event_at,
        last_event_at: receipt.last_event_at,
        issued_at: receipt.issued_at,
      },
      recomputed_root: recomputedRoot,
      // Redacted timeline: event names and times only, never payload contents.
      events: list.map((e) => ({
        seq: e.seq,
        event_type: e.event_type,
        event_hash: e.event_hash,
        created_at: e.created_at,
      })),
    };
  });
