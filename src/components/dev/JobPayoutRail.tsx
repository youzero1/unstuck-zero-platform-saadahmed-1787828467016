import { Link } from "@/lib/router-compat";
import { Check, Clock, Lock, ShieldCheck, Star } from "lucide-react";
import { PixelRobot } from "@/components/PixelIcons";
import { formatTimeRange, formatTokens, formatUsdShort, getPriceUsd, type DevTier, type JobType } from "@/lib/pricing";
import { clearingHoldHours, computePayout, formatPercent, type EarningFlags } from "@/lib/economics";

interface JobPayoutRailProps {
  credits: number;
  estimate: string;
  estimateHours: number;
  requester: any;
  techStack: string[];
  jobType?: JobType;
  tier?: DevTier;
  flags?: EarningFlags;
  children?: React.ReactNode;
}

export default function JobPayoutRail({
  credits,
  estimate,
  estimateHours,
  requester,
  techStack,
  jobType = "feature",
  tier = "verified",
  flags = {},
  children,
}: JobPayoutRailProps) {
  const payout = computePayout(credits, tier, jobType, flags);
  const takeHome = payout.totalCredits;
  const effectiveRate = estimateHours > 0 ? Math.round(takeHome / estimateHours) : 0;
  const holdHours = clearingHoldHours(tier);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-accent/30 bg-accent/5 p-5">
        <p className="font-pixel text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">Estimated payout</p>
        <p className="mt-2 font-pixel text-4xl font-bold leading-none text-accent">{formatTokens(takeHome)}</p>
        <p className="mt-1 font-sans text-lg font-semibold text-foreground">
          ≈ {formatUsdShort(getPriceUsd(takeHome))} take-home
        </p>
        <p className="mt-1.5 font-sans text-sm text-muted-foreground">
          Client pays {formatTokens(credits)} ({formatUsdShort(getPriceUsd(credits))}). Estimate assumes no revisions
          are requested.
        </p>

        <dl className="mt-4 space-y-2 border-t border-accent/20 pt-4 font-sans text-sm">
          <div className="flex items-center justify-between">
            <dt className="text-muted-foreground">
              Base share · {tier} ({Math.round(payout.baseShare * 100)}%)
            </dt>
            <dd className="text-foreground/90">{formatTokens(payout.baseCredits)}</dd>
          </div>

          {payout.activeBonuses.map((b) => (
            <div key={b.id} className="flex items-center justify-between">
              <dt className="flex items-center gap-1.5 text-emerald-500">
                <Check className="h-3.5 w-3.5" />
                {b.label}
              </dt>
              <dd className="text-emerald-500">{formatPercent(b.value)}</dd>
            </div>
          ))}

          {payout.floorTopUpCredits > 0 && (
            <div className="flex items-center justify-between">
              <dt className="text-emerald-500">Minimum payout top-up</dt>
              <dd className="text-emerald-500">+{formatTokens(payout.floorTopUpCredits)}</dd>
            </div>
          )}

          {payout.rescueCredits > 0 && (
            <div className="flex items-center justify-between">
              <dt className="text-emerald-500">Rescue surge</dt>
              <dd className="text-emerald-500">+{formatTokens(payout.rescueCredits)}</dd>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-accent/20 pt-2">
            <dt className="font-medium text-foreground">Take-home</dt>
            <dd className="text-right font-semibold text-foreground">
              {formatTokens(payout.totalCredits)}
              <span className="ml-1.5 font-normal text-muted-foreground">
                ≈ {formatUsdShort(getPriceUsd(payout.totalCredits))}
              </span>
            </dd>
          </div>

          <div className="flex items-center justify-between">
            <dt className="text-muted-foreground">Estimated time</dt>
            <dd className="text-foreground/90">{estimate}</dd>
          </div>
          {effectiveRate > 0 && (
            <div className="flex items-center justify-between">
              <dt className="text-muted-foreground">Effective rate</dt>
              <dd className="text-right font-semibold text-foreground">
                ≈ {formatTokens(effectiveRate)}/hr
                <span className="ml-1.5 font-normal text-muted-foreground">
                  ≈ {formatUsdShort(getPriceUsd(effectiveRate))}/hr
                </span>
              </dd>
            </div>
          )}
          <div className="flex items-center justify-between">
            <dt className="text-muted-foreground">Platform fee</dt>
            <dd className="text-right text-foreground/90">
              {formatTokens(payout.platformFee)}
              <span className="ml-1.5 text-muted-foreground">≈ {formatUsdShort(getPriceUsd(payout.platformFee))}</span>
            </dd>
          </div>
        </dl>

        {payout.lockedBonuses.length > 0 && (
          <div className="mt-4 border-t border-accent/20 pt-4">
            <p className="font-pixel text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              Unlock more on this job
            </p>
            <ul className="mt-2 space-y-2">
              {payout.lockedBonuses.map((b) => (
                <li key={b.id} className="flex items-start gap-2 font-sans text-xs leading-5 text-muted-foreground">
                  <Lock className="mt-0.5 h-3 w-3 shrink-0" />
                  <span>
                    <span className="font-medium text-foreground/80">{formatPercent(b.value)} {b.label}</span> -{" "}
                    {b.requirement}
                  </span>
                </li>
              ))}
            </ul>
            {payout.lockedBonuses.some((b) => b.id === "training" || b.id === "sss_certified") && (
              <Link
                to="/academy"
                className="mt-3 inline-block font-sans text-xs font-medium text-accent underline underline-offset-4"
              >
                Open the Academy
              </Link>
            )}
          </div>
        )}

        <p className="mt-4 font-sans text-xs leading-6 text-muted-foreground">
          The client's credits are held the moment you accept. Your earnings appear as pending, and become available{" "}
          {holdHours} hours after the work is approved.
        </p>
      </div>

      {/* The promise: what is fixed about this job before you accept it */}
      <div className="rounded-xl border border-border bg-muted/20 p-5">
        <p className="font-pixel text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
          What is guaranteed
        </p>
        <ul className="mt-3 space-y-3 font-sans text-sm">
          <li className="flex items-start justify-between gap-3">
            <span className="text-muted-foreground">Minimum payout</span>
            <span className="text-right font-medium text-foreground">
              {formatTokens(payout.floorCredits)}
              <span className="ml-1.5 font-normal text-muted-foreground">
                ≈ {formatUsdShort(getPriceUsd(payout.floorCredits))}
              </span>
            </span>
          </li>
          <li className="flex items-start justify-between gap-3">
            <span className="text-muted-foreground">Expected time</span>
            <span className="text-right font-medium text-foreground">{formatTimeRange(jobType)}</span>
          </li>
          <li className="flex items-start gap-2 text-muted-foreground">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
            <span>
              <span className="font-medium text-foreground/85">Scope lock</span>, 1 issue, 1 file or flow. New feature
              requests are a new summon, not extra work on this one.
            </span>
          </li>
          <li className="flex items-start gap-2 text-muted-foreground">
            <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
            <span>
              <span className="font-medium text-foreground/85">Auto-approve in 24h</span>, if the acceptance criteria
              pass and the client stays silent, the job approves itself.
            </span>
          </li>
          <li className="flex items-start gap-2 text-muted-foreground">
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
            <span>
              <span className="font-medium text-foreground/85">+10% for zero revisions</span>, close it clean and the
              bonus is paid automatically.
            </span>
          </li>
        </ul>
      </div>


      <div className="rounded-xl border border-border bg-muted/20 p-5">
        <p className="font-pixel text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">Client</p>
        <div className="mt-3 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent/20">
            {requester?.avatar_url ? (
              <img src={requester.avatar_url} alt="" className="h-full w-full object-cover" />
            ) : (
              <PixelRobot size={18} />
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate font-sans text-sm font-medium text-foreground">
              {requester?.full_name || "Builder"}
            </p>
            <div className="flex items-center gap-2 font-sans text-xs text-muted-foreground">
              {requester?.rating ? (
                <span className="flex items-center gap-1">
                  <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                  {Number(requester.rating).toFixed(1)}
                </span>
              ) : (
                <span>New client</span>
              )}
              {typeof requester?.total_sessions === "number" && <span>{requester.total_sessions} sessions</span>}
            </div>
          </div>
        </div>

        {techStack.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {techStack.map((t) => (
              <span key={t} className="rounded-full bg-muted px-2.5 py-1 font-sans text-[11px] text-muted-foreground">
                {t}
              </span>
            ))}
          </div>
        )}
      </div>

      {children}
    </div>
  );
}
