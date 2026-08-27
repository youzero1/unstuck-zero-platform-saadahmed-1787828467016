import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { WAVE_SECONDS, WAVE_SIZES, TIER_SCORE, requiredTracks } from "./matchDeveloper.server";

const InputSchema = z.object({
  requestType: z.string().optional(),
  projectId: z.string().nullable().optional(),
  description: z.string().optional(),
  helpRequestId: z.string(),
  preferredDeveloperId: z.string().optional(),
  prompt: z.string().optional(),
  techStack: z.array(z.string()).optional(),
});

export const matchDeveloper = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => InputSchema.parse(input))
  .handler(async ({ data }) => {
    const { requestType, description, helpRequestId, preferredDeveloperId, prompt, techStack } = data;

    const supabase = createClient(
      process.env['SUPABASE_URL']!,
      process.env['SUPABASE_SERVICE_ROLE_KEY']!
    );

    const jobType = String(requestType || "bug_fix");

    const { data: devs } = await supabase
      .from("profiles")
      .select("id, tier, avg_rating, rating, total_completed_jobs, specialties, dev_specialties, availability")
      .eq("role", "developer")
      .eq("is_online", true);

    const devList = (devs || []) as any[];
    const devIds = devList.map((d) => d.id);

    const passedByDev = new Map<string, Set<string>>();
    if (devIds.length > 0) {
      const { data: attempts } = await supabase
        .from("academy_attempts")
        .select("user_id, track_id, passed")
        .in("user_id", devIds)
        .eq("passed", true);
      for (const a of (attempts || []) as any[]) {
        if (!passedByDev.has(a.user_id)) passedByDev.set(a.user_id, new Set());
        passedByDev.get(a.user_id)!.add(a.track_id);
      }
    }

    const needed = requiredTracks(jobType);
    const stack: string[] = Array.isArray(techStack) ? techStack.map((t: string) => String(t).toLowerCase()) : [];

    const scored = devList
      .map((d) => {
        const passed = passedByDev.get(d.id) || new Set<string>();
        const trainedCount = needed.filter((t) => passed.has(t)).length;
        const fullyTrained = trainedCount === needed.length;
        const rating = Number(d.avg_rating ?? d.rating ?? 0);
        const specialties: string[] = [...(d.specialties || []), ...(d.dev_specialties || [])].map((s: string) =>
          String(s).toLowerCase()
        );
        const stackOverlap = stack.filter((t) => specialties.some((s) => s.includes(t) || t.includes(s))).length;

        let score = 0;
        score += TIER_SCORE[String(d.tier || "verified")] ?? 10;
        score += fullyTrained ? 40 : trainedCount * 8;
        score += rating * 6;
        score += Math.min(Number(d.total_completed_jobs || 0), 20);
        score += stackOverlap * 5;
        if (d.availability === "available") score += 5;
        if (preferredDeveloperId && d.id === preferredDeveloperId) score += 1000;

        return { id: d.id as string, score };
      })
      .sort((a, b) => b.score - a.score);

    const waves: string[][] = [];
    let cursor = 0;
    for (const size of WAVE_SIZES) {
      if (cursor >= scored.length) break;
      waves.push(scored.slice(cursor, cursor + size).map((s) => s.id));
      cursor += size;
    }
    const remaining = scored.slice(cursor).map((s) => s.id);
    if (remaining.length > 0) waves.push(remaining);

    const updateData: any = {
      request_type: jobType,
      status: "open_queue",
      matched_developer_id: null,
      match_expires_at: null,
      broadcast_waves: waves,
      broadcast_started_at: new Date().toISOString(),
      broadcast_wave_seconds: WAVE_SECONDS,
    };
    if (description) updateData.description = description;
    if (prompt) updateData.prompt = prompt;
    if (techStack) updateData.tech_stack = techStack;
    if (preferredDeveloperId) updateData.preferred_developer_id = preferredDeveloperId;

    await supabase.from("help_requests").update(updateData).eq("id", helpRequestId);

    const { count: queuePosition } = await supabase
      .from("help_requests")
      .select("*", { count: "exact", head: true })
      .eq("status", "open_queue");

    return {
      matched: false,
      openQueue: true,
      broadcast: true,
      ranked: true,
      onlineDevs: devList.length,
      firstWaveSize: waves[0]?.length || 0,
      waveCount: waves.length,
      waveSeconds: WAVE_SECONDS,
      fullyOpenInSeconds: Math.max(0, (waves.length - 1)) * WAVE_SECONDS,
      queuePosition: queuePosition || 1,
      message:
        waves.length > 0
          ? `Offered to the ${waves[0]!.length} best-matched developers first, widening every ${WAVE_SECONDS}s`
          : "No developers online, request queued for the next dev to come online",
    };
  });
