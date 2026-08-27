import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

const InputSchema = z.object({
  challenge_id: z.string(),
  developer_id: z.string(),
  submitted_code: z.string(),
  time_taken_seconds: z.number().optional(),
  paste_count: z.number().default(0),
  focus_lost_count: z.number().default(0),
  keystroke_metadata: z.any().nullable().default(null),
});

export const runChallenge = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => InputSchema.parse(input))
  .handler(async ({ data }) => {
    const {
      challenge_id,
      developer_id,
      submitted_code,
      time_taken_seconds,
      paste_count,
      focus_lost_count,
      keystroke_metadata,
    } = data;

    const supabase = createClient(
      process.env['SUPABASE_URL']!,
      process.env['SUPABASE_SERVICE_ROLE_KEY']!
    );

    const { data: challenge, error: cErr } = await supabase
      .from("challenges")
      .select("*")
      .eq("id", challenge_id)
      .single();

    if (cErr || !challenge) throw new Error("Challenge not found");

    const testCases = (challenge as any).test_cases as { input: string; expected: string }[];
    const results: { test: string; passed: boolean; expected: string; got: string }[] = [];

    const skill = (challenge as any).skill.toLowerCase();

    if (skill === "react" || skill === "typescript" || skill === "node.js") {
      for (const tc of testCases) {
        const expectedPatterns = tc.expected.toLowerCase().split(/\s*(?:or|,)\s*/);
        const codeLC = submitted_code.toLowerCase();
        const passed = expectedPatterns.some((pattern: string) => {
          const keywords = pattern.trim().split(/\s+/);
          return keywords.every((kw: string) => codeLC.includes(kw));
        });
        results.push({
          test: tc.input,
          passed,
          expected: tc.expected,
          got: passed ? tc.expected : "Pattern not found in submitted code",
        });
      }
    } else if (skill === "css") {
      for (const tc of testCases) {
        const codeLC = submitted_code.toLowerCase().replace(/\s+/g, " ");
        const expectedLC = tc.expected.toLowerCase();
        const keywords = expectedLC.match(/[a-z0-9@-]+/g)?.filter((w: string) => w.length > 2) || [];
        const passed = keywords.length > 0 && keywords.every((kw: string) => codeLC.includes(kw));
        results.push({
          test: tc.input,
          passed,
          expected: tc.expected,
          got: passed ? tc.expected : "Pattern not found in CSS",
        });
      }
    } else if (skill === "python") {
      for (const tc of testCases) {
        const codeLC = submitted_code.toLowerCase();
        const expectedLC = tc.expected.toLowerCase();
        const passed = expectedLC.split(/\s+/).filter((w: string) => w.length > 2).every((word: string) => codeLC.includes(word));
        results.push({
          test: tc.input,
          passed,
          expected: tc.expected,
          got: passed ? tc.expected : "Expected pattern not found",
        });
      }
    }

    const passedCount = results.filter((r) => r.passed).length;
    const score = Math.round((passedCount / Math.max(results.length, 1)) * 100);
    const allPassed = score === 100;

    const flagged = paste_count > 2 || focus_lost_count > 5;

    await supabase.from("challenge_attempts").insert({
      developer_id,
      challenge_id,
      submitted_code,
      passed: allPassed,
      score,
      time_taken_seconds,
      paste_count,
      focus_lost_count,
      keystroke_metadata,
      flagged,
    });

    let badge = null;
    if (allPassed) {
      const tierMap: Record<string, string> = { basic: "verified", advanced: "expert", elite: "elite" };
      const tier = tierMap[(challenge as any).difficulty] || "verified";

      const { data: existingBadge } = await supabase
        .from("dev_badges")
        .select("id")
        .eq("developer_id", developer_id)
        .eq("skill", (challenge as any).skill)
        .eq("tier", tier)
        .maybeSingle();

      if (!existingBadge) {
        const { data: newBadge } = await supabase
          .from("dev_badges")
          .insert({
            developer_id,
            skill: (challenge as any).skill,
            tier,
            challenge_id,
          })
          .select()
          .single();
        badge = newBadge;
      }
    }

    return { passed: allPassed, score, results, badge };
  });
