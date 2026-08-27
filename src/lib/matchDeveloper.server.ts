export const WAVE_SECONDS = 45;
export const WAVE_SIZES = [3, 7];

export const TIER_SCORE: Record<string, number> = { elite: 30, expert: 20, verified: 10 };

export function requiredTracks(jobType: string): string[] {
  if (jobType === "security" || jobType === "security_review") {
    return ["foundations", "trust", "sss", "evidence"];
  }
  return ["foundations", "trust", "session-craft"];
}
