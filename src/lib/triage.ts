// Triage: turn a plain-English problem into the right rung of the ladder,
// so a non-technical builder never has to guess which bucket they are in.

import type { JobType } from "@/lib/pricing";

export type TriageResult = {
  type: JobType;
  /** 0-1. Below 0.5 we present it as a guess rather than an answer. */
  confidence: number;
  /** Plain-English reason, shown to the user. */
  reason: string;
  /** Second-best rung, offered as a one-tap alternative. */
  alternative: JobType;
};

type Rule = {
  type: JobType;
  weight: number;
  patterns: RegExp[];
};

const RULES: Rule[] = [
  {
    type: "security",
    weight: 3,
    patterns: [
      /\bsecurity\b/i,
      /\bpen ?test/i,
      /\bvulnerab/i,
      /\bhacked?\b/i,
      /\bexposed?\b.*\b(key|secret|data)\b/i,
      /\brls\b/i,
      /\bgdpr|soc ?2|compliance\b/i,
      /\baudit\b/i,
    ],
  },
  {
    type: "appstore",
    weight: 3,
    patterns: [/app ?store/i, /\bios\b/i, /\bandroid\b/i, /play ?store/i, /\btestflight\b/i, /submit (my|the) app/i],
  },
  {
    type: "verify",
    weight: 2,
    patterns: [
      /\bis (it|this|my)\b.*\b(safe|ready|ok|okay|good|secure)\b/i,
      /\bshould i (ship|launch|publish|go live)/i,
      /\bready to (ship|launch|publish)/i,
      /\bsecond (pair of )?eyes?\b/i,
      /\bcheck (it|this|my)\b/i,
      /\breview\b/i,
      /\blook at\b/i,
      /\bnot sure if\b/i,
      /\bsanity check\b/i,
      /\bopinion\b/i,
    ],
  },
  {
    type: "tiny_fix",
    weight: 2,
    patterns: [
      /\btypo\b/i,
      /\bwrong (colou?r|text|label|font|size)\b/i,
      /\bmove the\b/i,
      /\bchange the (text|colou?r|label|wording|copy)\b/i,
      /\bspacing\b/i,
      /\balign/i,
      /\bsmall (change|tweak|fix)\b/i,
      /\bquick (change|tweak|fix)\b/i,
      /\bone (button|word|line|label)\b/i,
    ],
  },
  {
    type: "bug",
    weight: 2,
    patterns: [
      /\bbug\b/i,
      /\berror\b/i,
      /\bbroken?\b/i,
      /\bcrash/i,
      /\bblank (page|screen)\b/i,
      /\bwhite screen\b/i,
      /\bnot working\b/i,
      /\bdoes ?n[o']?t work\b/i,
      /\bwo ?n[o']?t (load|save|submit|open|log ?in)\b/i,
      /\bfails?\b/i,
      /\bstuck\b/i,
      /\bkeeps? (breaking|failing|crashing)\b/i,
      /\bcan ?'?t (log ?in|sign ?up|save|upload)\b/i,
    ],
  },
  {
    type: "feature",
    weight: 2,
    patterns: [
      /\badd (a|an|the)?\b/i,
      /\bbuild (a|an|me)\b/i,
      /\bimplement\b/i,
      /\bconnect (to|my|the)\b/i,
      /\bintegrat/i,
      /\bstripe|payments?|checkout\b/i,
      /\bauth(entication)?\b/i,
      /\bsign ?up|log ?in flow\b/i,
      /\bfinish (the|my)\b/i,
      /\bhalf.?(done|built|working)\b/i,
      /\balmost works?\b/i,
      /\bemail (sending|notifications?)\b/i,
    ],
  },
  {
    type: "sprint",
    weight: 2,
    patterns: [
      /\brefactor\b/i,
      /\barchitect/i,
      /\bwhole (app|thing|project)\b/i,
      /\beverything\b/i,
      /\brewrite\b/i,
      /\bmultiple\b/i,
      /\ba (bunch|lot) of\b/i,
      /\bmess\b/i,
      /\bscal(e|ing|able)\b/i,
      /\bplan (the|my)\b/i,
      /\bwalk me through\b/i,
      /\bpair\b/i,
      /\bwith me\b/i,
    ],
  },
];

const REASONS: Record<JobType, string> = {
  verify:
    "This sounds like you want someone to look and tell you what is going on, not change code. A human checks your app and tells you in plain English if it is safe to launch or what is wrong, in a short note.",
  tiny_fix: "This sounds like one small, obvious change in one place. That's the cheapest rung that actually touches code.",
  bug: "This sounds like something is broken and needs tracking down. A human finds the cause, fixes it, and verifies it against what you said 'done' means.",
  feature:
    "This sounds like something half-built that needs to actually work. A human takes it from AI draft to finished and tested.",
  sprint:
    "This spans several files or decisions, so it needs someone who owns the whole outcome and works through it alongside you.",
  architecture: "This needs someone who owns the whole outcome and works through it alongside you.",
  appstore: "You mentioned shipping to a mobile store. A human wraps your app and walks it through submission.",
  security:
    "You're asking about safety, data, or access. This runs the full SUMMON Security Standard and ends in a signed certificate.",
};

const ALTERNATIVES: Record<JobType, JobType> = {
  verify: "bug",
  tiny_fix: "bug",
  bug: "feature",
  feature: "sprint",
  sprint: "feature",
  architecture: "feature",
  appstore: "feature",
  security: "verify",
};

/** Longer, more complex descriptions nudge the ladder upward. */
function sizeSignal(text: string): number {
  const words = text.trim().split(/\s+/).length;
  if (words > 90) return 2;
  if (words > 45) return 1;
  return 0;
}

export function triage(input: string): TriageResult {
  const text = input.trim();
  const scores = new Map<JobType, number>();

  for (const rule of RULES) {
    let hits = 0;
    for (const p of rule.patterns) if (p.test(text)) hits += 1;
    if (hits > 0) scores.set(rule.type, (scores.get(rule.type) ?? 0) + hits * rule.weight);
  }

  const size = sizeSignal(text);
  if (size > 0) {
    scores.set("sprint", (scores.get("sprint") ?? 0) + size);
    scores.set("feature", (scores.get("feature") ?? 0) + size * 0.5);
    scores.set("tiny_fix", (scores.get("tiny_fix") ?? 0) - size);
  }
  if (size === 0 && text.split(/\s+/).length <= 12) {
    scores.set("tiny_fix", (scores.get("tiny_fix") ?? 0) + 0.5);
  }

  const ranked = [...scores.entries()].sort((a, b) => b[1] - a[1]);

  if (ranked.length === 0 || ranked[0]![1] <= 0) {
    return {
      type: "verify",
      confidence: 0.3,
      reason:
        "Not enough to place this yet, so start with the cheapest, safest rung. A human reads it, tells you what is actually wrong, and points you at the right next step.",
      alternative: "bug",
    };
  }

  const [topType, topScore] = ranked[0]!;
  const runnerUp = ranked[1];
  const gap = topScore - (runnerUp?.[1] ?? 0);
  const confidence = Math.max(0.35, Math.min(0.95, 0.45 + gap * 0.15 + Math.min(topScore, 6) * 0.05));

  return {
    type: topType,
    confidence,
    reason: REASONS[topType as JobType],
    alternative: (runnerUp?.[0] as JobType) ?? ALTERNATIVES[topType as JobType],
  };
}
