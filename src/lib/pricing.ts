// Platform-set pricing, flat price per rung of responsibility.
//
// The ladder is priced by what the human OWNS, not by hours:
//   $9    a human looked at it
//   $99   a human fixed a bounded thing
//   $299+ a human owns an outcome
//
// Tiers affect the developer's cut only. The client price never moves.

export type JobType =
  | 'verify'
  | 'tiny_fix'
  | 'bug'
  | 'feature'
  | 'sprint'
  | 'architecture' // legacy alias of `sprint`, kept so old rows still render
  | 'appstore'
  | 'security';

export type DevTier = 'verified' | 'expert' | 'elite';

export const JOB_TYPE_LABELS: Record<JobType, string> = {
  verify: 'Human Verify',
  tiny_fix: 'Tiny Fix',
  bug: 'Bug Fix',
  feature: 'Feature Finish',
  sprint: 'Guided Sprint',
  architecture: 'Guided Sprint',
  appstore: 'App Store Deploy',
  security: 'Security Review',
};

/** One line on what the human actually owns at this rung. */
export const JOB_OWNS: Record<JobType, string> = {
  verify: 'A straight answer in plain English. A human looks at your build and tells you if it is safe to launch or what is wrong, in a short one-page note. No code changes.',
  tiny_fix: 'One obvious thing, in one file, fixed.',
  bug: 'One bounded issue, fixed and verified against acceptance criteria.',
  feature: 'A feature taken from AI draft to actually working.',
  sprint: 'An outcome, across files, worked through with you.',
  architecture: 'An outcome, across files, worked through with you.',
  appstore: 'Your app, live in the store.',
  security: 'A signed SUMMON Security Standard certificate.',
};

/** Expected time range shown to both sides, in minutes. */
export const JOB_TIME_RANGE: Record<JobType, [number, number]> = {
  verify: [5, 10],
  tiny_fix: [10, 20],
  bug: [15, 45],
  feature: [60, 180],
  sprint: [180, 300],
  architecture: [180, 300],
  appstore: [60, 120],
  security: [120, 240],
};

// Flat client-facing prices in credits (10cr = $1).
export const JOB_PRICES: Record<JobType, number> = {
  verify: 90, // $9
  tiny_fix: 390, // $39
  bug: 990, // $99
  feature: 2990, // $299
  sprint: 7490, // $749
  architecture: 7490, // $749
  appstore: 3990, // $399
  security: 4990, // $499
};

/** Nothing pays a developer less than this on a given rung, in USD. */
export const JOB_MIN_PAYOUT_USD: Record<JobType, number> = {
  verify: 6,
  tiny_fix: 24,
  bug: 60,
  feature: 190,
  sprint: 480,
  architecture: 480,
  appstore: 250,
  security: 320,
};

/** Rungs in ladder order, cheapest first. Excludes the legacy alias. */
export const JOB_LADDER: JobType[] = [
  'verify',
  'tiny_fix',
  'bug',
  'feature',
  'sprint',
  'appstore',
  'security',
];

export const TIER_LABELS: Record<DevTier, string> = {
  verified: 'Verified',
  expert: 'Expert',
  elite: 'Elite',
};

// Tiers affect dev share, NOT client price
// Verified: dev 75%, platform 25%
// Expert:   dev 80%, platform 20%
// Elite:    dev 85%, platform 15%
export const DEV_SHARE: Record<DevTier, number> = {
  verified: 0.75,
  expert: 0.80,
  elite: 0.85,
};

export function getPrice(jobType: JobType): number {
  return JOB_PRICES[jobType] ?? JOB_PRICES.bug;
}

export function getPriceUsd(credits: number): number {
  return credits / 10;
}

export function formatCredits(credits: number): string {
  return `${credits.toLocaleString()}cr`;
}

/** Client- and developer-facing price. Everything is denominated in tokens. */
export function formatTokens(credits: number): string {
  return `${credits.toLocaleString()} tokens`;
}

/** Compact token price, for tight rows and ladder rails. */
export function formatTokensShort(credits: number): string {
  return `${credits.toLocaleString()}T`;
}


export function formatUsd(usd: number): string {
  return `$${usd.toFixed(2)}`;
}

/** Whole-dollar price, for the client-facing ladder. */
export function formatUsdShort(usd: number): string {
  return Number.isInteger(usd) ? `$${usd}` : `$${usd.toFixed(2)}`;
}

export function formatPrice(credits: number, showUsd: boolean = false): string {
  if (showUsd) {
    return `${formatCredits(credits)} (${formatUsd(getPriceUsd(credits))})`;
  }
  return formatCredits(credits);
}

export function formatTimeRange(jobType: JobType): string {
  const [lo, hi] = JOB_TIME_RANGE[jobType] ?? JOB_TIME_RANGE.bug;
  const hrs = (m: number) => `${Math.round((m / 60) * 10) / 10}`;
  if (hi >= 60) return `${lo >= 60 ? hrs(lo) : `${Math.round((lo / 60) * 10) / 10}`}-${hrs(hi)} hr`;
  return `${lo}-${hi} min`;
}

/** Calculate fees based on dev tier, client always pays flat price */
export function calcFees(totalCredits: number, tier: DevTier) {
  const devEarnings = Math.round(totalCredits * DEV_SHARE[tier]);
  const platformFee = totalCredits - devEarnings;
  return { platformFee, devEarnings };
}

// Tier requirements (earned, not chosen)
export const TIER_REQUIREMENTS = {
  expert: { challengesPassed: 3, completedJobs: 5, minAvgRating: 4.0 },
  elite: { challengesPassed: 5, completedJobs: 15, minAvgRating: 4.5 },
};
