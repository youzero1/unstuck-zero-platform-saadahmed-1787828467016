// SUMMON credit economics, the single source of truth for how a flat client
// price is split between the developer and the platform.
//
// Principle: the client price never changes. Everything a developer earns above
// their tier's base share comes out of the platform's margin, and is earned by
// the things that lower the platform's cost to serve, training, speed, quality
// and low revision rates.

import { DEV_SHARE, JOB_MIN_PAYOUT_USD, getPriceUsd, type DevTier, type JobType } from "@/lib/pricing";

/** Platform never takes less than this share of the client price. */
export const PLATFORM_FLOOR = 0.08;
/** Hard ceiling on the quality multiplier. */
export const MAX_MULTIPLIER = 1.20;

/** Flat platform-funded bonus for 5 clean sessions in a rolling 7 days. */
export const STREAK_BONUS_CREDITS = 25;
export const STREAK_SESSIONS_REQUIRED = 5;
/** Platform-funded surge on jobs that went unclaimed past the match window. */
export const RESCUE_SURGE = 0.15;

export type BonusId = "training" | "rating" | "response" | "no_revisions" | "sss_certified";

export interface BonusDefinition {
  id: BonusId;
  label: string;
  /** Additive fraction, e.g. 0.04 = +4%. */
  value: number;
  /** What the developer has to do to unlock it. */
  requirement: string;
  /** Why the platform can afford to pay it. */
  rationale: string;
  /** Only applies to these job types. Omitted means all job types. */
  jobTypes?: JobType[];
}

export const BONUSES: BonusDefinition[] = [
  {
    id: "training",
    label: "Training complete",
    value: 0.04,
    requirement: "Finish the Academy track for this job type",
    rationale: "Trained developers need less support and produce fewer revisions.",
  },
  {
    id: "rating",
    label: "Rating 4.8+",
    value: 0.03,
    requirement: "Hold a rolling 30-day rating of 4.8 or higher",
    rationale: "High-rated work produces fewer disputes and refunds.",
  },
  {
    id: "response",
    label: "Fast first response",
    value: 0.02,
    requirement: "Reply to the client within 5 minutes of accepting",
    rationale: "Fast first contact raises session conversion for the platform.",
  },
  {
    id: "no_revisions",
    label: "Zero revisions",
    value: 0.10,
    requirement: "Close the session without a revision request",
    rationale: "Every avoided revision is a direct cost saving.",
  },
  {
    id: "sss_certified",
    label: "SSS v1 certified",
    value: 0.03,
    requirement: "Pass the SSS v1 track and the practice review",
    rationale: "Certified reviewers replace manual QA of the certificate.",
    jobTypes: ["security"],
  },
];

export interface EarningFlags {
  trainingComplete?: boolean;
  ratingHigh?: boolean;
  fastResponse?: boolean;
  zeroRevisions?: boolean;
  sssCertified?: boolean;
  /** Job went unclaimed past the match window. */
  rescue?: boolean;
}

const FLAG_BY_BONUS: Record<BonusId, keyof EarningFlags> = {
  training: "trainingComplete",
  rating: "ratingHigh",
  response: "fastResponse",
  no_revisions: "zeroRevisions",
  sss_certified: "sssCertified",
};

export interface BonusLine extends BonusDefinition {
  active: boolean;
}

export interface PayoutBreakdown {
  clientCredits: number;
  tier: DevTier;
  baseShare: number;
  baseCredits: number;
  /** Multiplier after cap and platform-floor clamping. */
  multiplier: number;
  /** Multiplier before clamping, useful for explaining a clamp. */
  rawMultiplier: number;
  clamped: boolean;
  devEarnings: number;
  platformFee: number;
  devEarningsUsd: number;
  bonuses: BonusLine[];
  activeBonuses: BonusLine[];
  lockedBonuses: BonusLine[];
  rescueCredits: number;
  /** Platform top-up applied when the rung's minimum payout was not met. */
  floorTopUpCredits: number;
  /** Minimum take-home for this rung, in credits. */
  floorCredits: number;
  totalCredits: number;
  totalUsd: number;
}

/** Bonuses that can apply to a given job type. */
export function bonusesForJobType(jobType: JobType): BonusDefinition[] {
  return BONUSES.filter((b) => !b.jobTypes || b.jobTypes.includes(jobType));
}

export function computePayout(
  clientCredits: number,
  tier: DevTier = "verified",
  jobType: JobType = "feature",
  flags: EarningFlags = {},
): PayoutBreakdown {
  const baseShare = DEV_SHARE[tier] ?? DEV_SHARE.verified;
  const applicable = bonusesForJobType(jobType);

  const bonuses: BonusLine[] = applicable.map((b) => ({
    ...b,
    active: Boolean(flags[FLAG_BY_BONUS[b.id]]),
  }));

  const rawMultiplier = bonuses.reduce((m, b) => (b.active ? m + b.value : m), 1);

  // Cap, then clamp so the platform never drops below its floor.
  const maxShare = 1 - PLATFORM_FLOOR;
  const capped = Math.min(rawMultiplier, MAX_MULTIPLIER);
  const multiplier = Math.min(capped, maxShare / baseShare);
  const clamped = multiplier < rawMultiplier - 1e-9;

  const baseCredits = Math.round(clientCredits * baseShare);
  const devEarnings = Math.round(clientCredits * baseShare * multiplier);
  const rescueCredits = flags.rescue ? Math.round(clientCredits * RESCUE_SURGE) : 0;

  // Responsibility has a minimum price: if the rung's floor is not met, the
  // platform tops the developer up out of its own margin.
  const floorCredits = Math.round((JOB_MIN_PAYOUT_USD[jobType] ?? 0) * 10);
  const earnedBeforeFloor = devEarnings + rescueCredits;
  const floorTopUpCredits = Math.max(0, floorCredits - earnedBeforeFloor);
  const totalCredits = earnedBeforeFloor + floorTopUpCredits;
  const platformFee = clientCredits - totalCredits;

  return {
    clientCredits,
    tier,
    baseShare,
    baseCredits,
    multiplier,
    rawMultiplier,
    clamped,
    devEarnings,
    platformFee,
    devEarningsUsd: getPriceUsd(devEarnings),
    bonuses,
    activeBonuses: bonuses.filter((b) => b.active),
    lockedBonuses: bonuses.filter((b) => !b.active),
    rescueCredits,
    floorTopUpCredits,
    floorCredits,
    totalCredits,
    totalUsd: getPriceUsd(totalCredits),
  };
}

/** Clearing hold before pending earnings become available, in hours. */
export function clearingHoldHours(tier: DevTier): number {
  return tier === "elite" ? 24 : 72;
}

export function formatMultiplier(multiplier: number): string {
  return `${multiplier.toFixed(2)}x`;
}

export function formatPercent(value: number): string {
  return `${value > 0 ? "+" : ""}${Math.round(value * 100)}%`;
}
