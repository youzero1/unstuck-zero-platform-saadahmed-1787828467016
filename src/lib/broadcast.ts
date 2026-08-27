// Ranked broadcasting, a job is offered to the best-matched developers first,
// then widens wave by wave until it is open to every online developer.

export interface BroadcastFields {
  broadcast_waves?: string[][] | null;
  broadcast_started_at?: string | null;
  broadcast_wave_seconds?: number | null;
  status?: string | null;
  matched_developer_id?: string | null;
  preferred_developer_id?: string | null;
}

export const DEFAULT_WAVE_SECONDS = 45;

/** Which wave is currently live (0-indexed). Grows past the last wave = open to all. */
export function currentWaveIndex(req: BroadcastFields, now: number = Date.now()): number {
  if (!req.broadcast_started_at) return Number.MAX_SAFE_INTEGER;
  const seconds = req.broadcast_wave_seconds || DEFAULT_WAVE_SECONDS;
  const elapsed = (now - new Date(req.broadcast_started_at).getTime()) / 1000;
  return Math.max(0, Math.floor(elapsed / seconds));
}

/** Zero-indexed wave the dev sits in, or -1 when they are not ranked at all. */
export function devWave(req: BroadcastFields, devId: string): number {
  const waves = req.broadcast_waves || [];
  for (let i = 0; i < waves.length; i++) {
    if ((waves[i] || []).includes(devId)) return i;
  }
  return -1;
}

/** True once the job is visible to everyone, ranked or not. */
export function isFullyOpen(req: BroadcastFields, now: number = Date.now()): boolean {
  const waves = req.broadcast_waves || [];
  if (!req.broadcast_started_at || waves.length === 0) return true;
  return currentWaveIndex(req, now) >= waves.length;
}

/** Should this developer see this request right now? */
export function isVisibleToDev(req: BroadcastFields, devId: string, now: number = Date.now()): boolean {
  if (req.matched_developer_id === devId || req.preferred_developer_id === devId) return true;
  if (isFullyOpen(req, now)) return true;
  const wave = devWave(req, devId);
  if (wave === -1) return false;
  return wave <= currentWaveIndex(req, now);
}

/** Seconds until this developer can see the request. 0 when already visible. */
export function secondsUntilVisible(req: BroadcastFields, devId: string, now: number = Date.now()): number {
  if (isVisibleToDev(req, devId, now)) return 0;
  const waves = req.broadcast_waves || [];
  const seconds = req.broadcast_wave_seconds || DEFAULT_WAVE_SECONDS;
  const startedAt = req.broadcast_started_at ? new Date(req.broadcast_started_at).getTime() : now;
  const wave = devWave(req, devId);
  const targetWave = wave === -1 ? waves.length : wave;
  const opensAt = startedAt + targetWave * seconds * 1000;
  return Math.max(0, Math.ceil((opensAt - now) / 1000));
}

/** Short label for the priority state of a request for a given dev. */
export function broadcastLabel(req: BroadcastFields, devId: string, now: number = Date.now()): string | null {
  if (isFullyOpen(req, now)) return null;
  const wave = devWave(req, devId);
  if (wave === 0) return "Priority offer";
  if (wave > 0) return "Early access";
  return null;
}
