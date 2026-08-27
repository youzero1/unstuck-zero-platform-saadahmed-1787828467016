import { useTierProgress } from '@/hooks/useTierProgress';
import { TIER_LABELS, type DevTier } from '@/lib/pricing';
import TierBadge from './TierBadge';
import { PixelLightning, PixelCheck, PixelStar, PixelChart } from './PixelIcons';

function ProgressBar({ value, color }: { value: number; color: string }) {
  return (
    <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
      <div
        className={`h-full rounded-full transition-all duration-500 ${color}`}
        style={{ width: `${Math.min(100, value)}%` }}
      />
    </div>
  );
}

export default function TierProgress() {
  const { data: tp, isLoading } = useTierProgress();

  if (isLoading || !tp) return null;

  const { currentTier, nextTier, nextRequirements, progress, challengesPassed, completedJobs, avgRating } = tp;

  return (
    <div className="editorial-card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-pixel text-base font-bold text-foreground flex items-center gap-2">
          <PixelChart size={16} /> Tier Progress
        </h3>
        <TierBadge tier={currentTier} size="md" />
      </div>

      {!nextTier ? (
        <div className="text-center py-4">
          <PixelStar size={32} className="mx-auto mb-2" />
          <p className="text-sm font-medium text-foreground">You've reached Elite tier!</p>
          <p className="text-xs text-muted-foreground">The highest tier on SUMMON</p>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-xs text-muted-foreground">
            Progress toward <TierBadge tier={nextTier} size="sm" />
          </p>

          {/* Challenges */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <PixelLightning size={10} /> Challenges Passed
              </span>
              <span className="text-xs font-bold text-foreground">
                {challengesPassed}/{nextRequirements!.challengesPassed}
              </span>
            </div>
            <ProgressBar value={progress.challenges} color="bg-blue-500" />
          </div>

          {/* Jobs */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <PixelCheck size={10} /> Completed Jobs
              </span>
              <span className="text-xs font-bold text-foreground">
                {completedJobs}/{nextRequirements!.completedJobs}
              </span>
            </div>
            <ProgressBar value={progress.jobs} color="bg-emerald-500" />
          </div>

          {/* Rating */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <PixelStar size={10} /> Avg Rating
              </span>
              <span className="text-xs font-bold text-foreground">
                {avgRating > 0 ? avgRating.toFixed(1) : '-'}/{nextRequirements!.minAvgRating}+
              </span>
            </div>
            <ProgressBar value={progress.rating} color="bg-amber-500" />
          </div>
        </div>
      )}
    </div>
  );
}
