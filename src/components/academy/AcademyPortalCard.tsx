import { Link } from "@/lib/router-compat";
import { ArrowRight, GraduationCap } from "lucide-react";
import { TRACKS } from "@/lib/academy/curriculum";
import { useAcademyStatus } from "@/hooks/useAcademy";
import { useAuth } from "@/contexts/AuthContext";
import { BONUSES, computePayout, formatMultiplier, formatPercent } from "@/lib/economics";
import type { DevTier } from "@/lib/pricing";

export default function AcademyPortalCard() {
  const status = useAcademyStatus();
  const { profile } = useAuth();
  const tier: DevTier = ((profile as any)?.tier as DevTier) || "verified";
  const ratingHigh = Number((profile as any)?.avg_rating ?? (profile as any)?.rating ?? 0) >= 4.8;

  const flags = {
    trainingComplete: status.isTrainedFor("feature"),
    ratingHigh,
    sssCertified: status.sssCertified,
  };
  const payout = computePayout(150, tier, "feature", flags);
  const nextTrack = TRACKS.find((t) => !status.isTrackComplete(t.id));

  return (
    <div className="editorial-card p-6">
      <h3 className="mb-1 flex items-center gap-2 font-pixel text-base font-bold text-foreground">
        <GraduationCap className="h-4 w-4 text-accent" /> Academy
      </h3>
      <p className="font-sans text-sm text-muted-foreground">
        Training ranks you higher in matching and raises your take-home on every session.
      </p>

      <div className="mt-4 flex items-center justify-between">
        <span className="font-sans text-xs uppercase tracking-wider text-muted-foreground">Tracks complete</span>
        <span className="font-pixel text-sm font-bold text-accent">
          {status.completedTrackCount} / {TRACKS.length}
        </span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-accent transition-all duration-500"
          style={{ width: `${status.overallProgress}%` }}
        />
      </div>

      <div className="mt-5 rounded-lg border border-border bg-muted/20 p-4">
        <div className="flex items-center justify-between">
          <span className="font-sans text-sm text-muted-foreground">Current multiplier</span>
          <span className="font-pixel text-lg font-bold text-accent">{formatMultiplier(payout.multiplier)}</span>
        </div>
        <p className="mt-1 font-sans text-xs text-muted-foreground">
          {tier} base {Math.round(payout.baseShare * 100)}% · {payout.activeBonuses.length} of{" "}
          {payout.bonuses.length} bonuses active
        </p>

        <ul className="mt-3 space-y-1.5">
          {payout.bonuses.map((b) => (
            <li key={b.id} className="flex items-center justify-between font-sans text-xs">
              <span className={b.active ? "text-foreground" : "text-muted-foreground"}>{b.label}</span>
              <span className={b.active ? "text-emerald-500" : "text-muted-foreground/60"}>
                {formatPercent(b.value)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {nextTrack ? (
        <Link
          to={`/academy/${nextTrack.id}`}
          className="mt-4 flex items-center justify-between rounded-lg border border-accent/40 bg-accent/5 px-4 py-3 transition-colors hover:bg-accent/10"
        >
          <span className="font-sans text-sm">
            <span className="text-muted-foreground">Next up: </span>
            <span className="font-medium text-foreground">{nextTrack.title}</span>
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-accent" />
        </Link>
      ) : (
        <Link
          to="/academy"
          className="mt-4 flex items-center justify-between rounded-lg border border-emerald-500/40 bg-emerald-500/5 px-4 py-3"
        >
          <span className="font-sans text-sm text-emerald-500">
            Every track complete, full training multiplier active
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-emerald-500" />
        </Link>
      )}

      <p className="mt-3 font-sans text-[11px] leading-5 text-muted-foreground">
        {BONUSES.find((b) => b.id === "training")?.rationale}
      </p>
    </div>
  );
}
