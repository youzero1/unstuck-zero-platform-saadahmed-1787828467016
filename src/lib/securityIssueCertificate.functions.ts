import { createServerFn } from "@tanstack/react-start";
import { SEVERITIES } from "./securityIssueCertificate.server";
import { uuidRe } from "./validation.server";
import { getRequestHeader } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { GENESIS_HASH, canonicalize, eventHash, sha256Hex, shortPublicId } from "@/lib/server/trustHash";

const InputSchema = z.object({
  review_id: z.string(),
  out_of_scope: z.string().nullable().optional(),
  controls_total: z.number(),
  supersedes_public_id: z.string().nullable().optional(),
});


export const securityIssueCertificate = createServerFn({ method: "POST" })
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

    const reviewId = data.review_id;
    const outOfScope = typeof data.out_of_scope === "string" ? data.out_of_scope.slice(0, 2000) : null;
    const controlsTotal = data.controls_total;
    if (!uuidRe.test(reviewId)) throw new Error("review_id must be a UUID");
    if (!Number.isInteger(controlsTotal) || controlsTotal <= 0 || controlsTotal > 500) {
      throw new Error("controls_total must be a positive integer");
    }

    const admin = createClient(process.env['SUPABASE_URL']!, process.env['SUPABASE_SERVICE_ROLE_KEY']!);

    const { data: review, error: reviewError } = await admin
      .from("security_reviews")
      .select("*")
      .eq("id", reviewId)
      .maybeSingle();
    if (reviewError) throw new Error(reviewError.message);
    if (!review) throw new Error("Review not found");
    if (review.reviewer_id !== userId) throw new Error("Only the assigned reviewer can issue a certificate");

    const { data: existing } = await admin
      .from("security_certificates")
      .select("*")
      .eq("review_id", reviewId)
      .maybeSingle();
    if (existing) return { certificate: existing, already_issued: true };

    const { data: controls, error: controlsError } = await admin
      .from("security_review_controls")
      .select("control_id, domain_id, result")
      .eq("review_id", reviewId)
      .order("control_id", { ascending: true });
    if (controlsError) throw new Error(controlsError.message);
    if (!controls || controls.length === 0) {
      throw new Error("No checklist results recorded yet");
    }

    const unanswered = controls.filter((c) => !c.result);
    if (unanswered.length > 0) throw new Error("Every recorded control needs a result");

    const { data: findings, error: findingsError } = await admin
      .from("security_findings")
      .select("id, severity, status, title, created_at")
      .eq("review_id", reviewId)
      .order("created_at", { ascending: true });
    if (findingsError) throw new Error(findingsError.message);

    const counts: Record<string, { total: number; resolved: number }> = {};
    for (const s of SEVERITIES) counts[s] = { total: 0, resolved: 0 };
    for (const f of findings ?? []) {
      const sev = SEVERITIES.includes(f.severity as typeof SEVERITIES[number]) ? f.severity : "informational";
      counts[sev]!.total += 1;
      if (f.status === "resolved") counts[sev]!.resolved += 1;
    }

    const examined = controls.length;
    const coveragePct = Math.round((examined / controlsTotal) * 100);
    const domains = Array.from(new Set(controls.map((c) => c.domain_id))).sort();

    const { data: reviewerProfile } = await admin
      .from("profiles")
      .select("full_name, tier")
      .eq("id", userId)
      .maybeSingle();

    const issuedAt = new Date();
    const validUntil = new Date(issuedAt.getTime() + (review.validity_days ?? 90) * 86_400_000);

    // Commit to the exact results and findings without revealing any of them.
    const findingLeaves: string[] = [];
    for (const f of findings ?? []) {
      findingLeaves.push(await sha256Hex(canonicalize({ id: f.id, severity: f.severity, status: f.status })));
    }
    const rootHash = await sha256Hex(
      canonicalize({
        review_id: reviewId,
        session_id: review.session_id,
        standard_version: review.standard_version,
        controls: controls.map((c) => ({ id: c.control_id, result: c.result })),
        findings: findingLeaves,
        coverage_pct: coveragePct,
        issued_at: issuedAt.toISOString(),
      }),
    );

    const publicId = shortPublicId();

    const { data: certificate, error: certError } = await admin
      .from("security_certificates")
      .insert({
        review_id: reviewId,
        public_id: publicId,
        session_id: review.session_id,
        app_name: review.app_name,
        standard_version: review.standard_version,
        reviewer_name: reviewerProfile?.full_name || "SUMMON reviewer",
        reviewer_tier: reviewerProfile?.tier ?? null,
        coverage_pct: coveragePct,
        controls_examined: examined,
        controls_total: controlsTotal,
        domains,
        counts,
        out_of_scope: outOfScope,
        root_hash: rootHash,
        issued_at: issuedAt.toISOString(),
        valid_until: validUntil.toISOString(),
        supersedes_public_id: typeof data.supersedes_public_id === "string" ? data.supersedes_public_id : null,
      })
      .select("*")
      .single();
    if (certError) throw new Error(certError.message);

    await admin
      .from("security_reviews")
      .update({ status: "certified", completed_at: issuedAt.toISOString(), valid_until: validUntil.toISOString() })
      .eq("id", reviewId);

    // Chain the issuance onto the session's existing audit record when one exists.
    const { data: pack } = await admin
      .from("work_packs")
      .select("id")
      .eq("session_id", review.session_id)
      .maybeSingle();
    if (pack) {
      const { data: last } = await admin
        .from("audit_events")
        .select("seq, event_hash")
        .eq("session_id", review.session_id)
        .order("seq", { ascending: false })
        .limit(1)
        .maybeSingle();
      const seq = (last?.seq ?? 0) + 1;
      const prevHash = last?.event_hash ?? GENESIS_HASH;
      const payload = {
        public_id: publicId,
        standard_version: review.standard_version,
        coverage_pct: coveragePct,
        root_hash: rootHash,
      };
      const hash = await eventHash({
        seq,
        session_id: review.session_id,
        event_type: "certificate_issued",
        payload,
        prev_hash: prevHash,
      });
      await admin.from("audit_events").insert({
        session_id: review.session_id,
        work_pack_id: pack.id,
        seq,
        actor_id: userId,
        actor_role: "developer",
        event_type: "certificate_issued",
        payload,
        prev_hash: prevHash,
        event_hash: hash,
      });
    }

    return { certificate };
  });
