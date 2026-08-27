import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Star, Clock, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PixelLightning, PixelHammer, PixelCompass, PixelChart, PixelRobot } from "@/components/PixelIcons";
import { broadcastLabel } from "@/lib/broadcast";
import { formatTokens, formatUsdShort, getPriceUsd, type JobType } from "@/lib/pricing";
import { computePayout } from "@/lib/economics";


const REQUEST_TYPE_CONFIG: Record<string, { label: string; color: string; bgColor: string; estimate: string }> = {
  verify: { label: "Human Verify", color: "text-accent", bgColor: "bg-accent/15 border-accent/30", estimate: "5-10 min" },
  tiny_fix: { label: "Tiny Fix", color: "text-orange-400", bgColor: "bg-orange-500/15 border-orange-500/30", estimate: "10-20 min" },
  bug: { label: "Bug Fix", color: "text-red-400", bgColor: "bg-red-500/15 border-red-500/30", estimate: "15-45 min" },
  bug_fix: { label: "Bug Fix", color: "text-red-400", bgColor: "bg-red-500/15 border-red-500/30", estimate: "15-45 min" },
  feature: { label: "Feature Finish", color: "text-blue-400", bgColor: "bg-blue-500/15 border-blue-500/30", estimate: "1-3 hr" },
  sprint: { label: "Guided Sprint", color: "text-purple-400", bgColor: "bg-purple-500/15 border-purple-500/30", estimate: "3-5 hr" },
  security: { label: "Security Review", color: "text-emerald-400", bgColor: "bg-emerald-500/15 border-emerald-500/30", estimate: "2-4 hr" },
  appstore: { label: "App Store Deploy", color: "text-emerald-400", bgColor: "bg-emerald-500/15 border-emerald-500/30", estimate: "1-2 hr" },
  feature_build: { label: "Feature Finish", color: "text-blue-400", bgColor: "bg-blue-500/15 border-blue-500/30", estimate: "1-3 hr" },
  architecture: { label: "Guided Sprint", color: "text-purple-400", bgColor: "bg-purple-500/15 border-purple-500/30", estimate: "3-5 hr" },
  app_store_deploy: { label: "App Store Deploy", color: "text-emerald-400", bgColor: "bg-emerald-500/15 border-emerald-500/30", estimate: "~1-2 hr" },
};

function timeAgo(date: string) {
  const s = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

interface JobCardProps {
  request: any;
  onAccept: (id: string) => void;
  onPass: (id: string) => void;
  isAccepting?: boolean;
  isPassing?: boolean;
  currentUserId?: string;
}

export default function JobCard({ request, onAccept, onPass, isAccepting, isPassing, currentUserId }: JobCardProps) {
  const isMatchedToMe = request.matched_developer_id === currentUserId && request.status === "matched";
  const isOpenQueue = request.status === "open_queue";
  const isPending = request.status === "pending";

  // Countdown timer for matched requests
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

  useEffect(() => {
    if (!isMatchedToMe || !request.match_expires_at) return;
    const update = () => {
      const left = Math.max(0, Math.floor((new Date(request.match_expires_at).getTime() - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left <= 0) return;
    };
    update();
    const iv = setInterval(update, 1000);
    return () => clearInterval(iv);
  }, [isMatchedToMe, request.match_expires_at]);

  const typeConfig = REQUEST_TYPE_CONFIG[request.request_type] || REQUEST_TYPE_CONFIG['bug_fix'];
  const project = request.project;
  const requester = request.requester;
  const priorityLabel = currentUserId ? broadcastLabel(request, currentUserId) : null;
  // Transparent estimate: what this developer would actually take home.
  const normalizedType = ({ bug_fix: "bug", feature_build: "feature" } as Record<string, string>)[
    request.request_type
  ] ?? request.request_type;
  const estTakeHome = computePayout(
    request.credits_offered ?? 0,
    "verified",
    (normalizedType || "bug") as JobType,
  ).totalCredits;


  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className={`editorial-card p-5 relative overflow-hidden transition-all ${
        isMatchedToMe ? "ring-2 ring-accent shadow-[0_0_24px_rgba(249,115,22,0.15)]" : ""
      }`}
    >
      {/* Top row: badges + time */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          {/* Ranked broadcast badge */}
          {priorityLabel && (
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold border border-accent/40 bg-accent/10 text-accent">
              {priorityLabel}
            </span>
          )}
          {/* Request type badge */}
          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${typeConfig!.bgColor} ${typeConfig!.color}`}>
            {typeConfig!.label}
          </span>

          {/* Queue badge */}
          {isOpenQueue && (
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-yellow-500/15 border border-yellow-500/30 text-yellow-400">
              Open Queue
            </span>
          )}
          {isMatchedToMe && (
            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-accent/15 border border-accent/30 text-accent animate-pulse">
              Matched to You
            </span>
          )}
        </div>
        <span className="text-[11px] text-muted-foreground shrink-0">{timeAgo(request.created_at)}</span>
      </div>

      {/* Project name */}
      {project?.name && (
        <h4 className="font-pixel text-sm font-bold text-foreground mb-1 truncate">{project.name}</h4>
      )}

      {/* Project description */}
      {project?.description && (
        <p className="text-xs text-muted-foreground mb-2 line-clamp-1">{project.description}</p>
      )}

      {/* Context URL (from extension) */}
      {request.metadata?.pageUrl && (
        <a
          href={request.metadata.pageUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-accent hover:underline truncate block mb-1"
        >
          {request.metadata.pageUrl}
        </a>
      )}

      {/* Platform detected */}
      {request.metadata?.platform && (
        <span className="inline-block px-2 py-0.5 rounded-full bg-muted text-muted-foreground text-[10px] font-medium mb-2">
          {request.metadata.platform}
        </span>
      )}

      {/* Issue / prompt text */}
      <p className="text-sm text-foreground mb-3 line-clamp-2">
        {request.prompt || request.description || "Help needed"}
      </p>

      {/* Tech stack tags */}
      {(request.tech_stack?.length > 0 || project?.tech_stack?.length > 0) && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {(request.tech_stack || project?.tech_stack || []).slice(0, 6).map((tag: string) => (
            <span key={tag} className="px-2 py-0.5 rounded-full bg-muted text-muted-foreground text-[10px] font-medium">
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Bottom row: client info + credits + estimate + actions */}
      <div className="flex items-center justify-between gap-3">
        {/* Client info */}
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-full bg-accent/20 flex items-center justify-center overflow-hidden shrink-0">
            {requester?.avatar_url ? (
              <img src={requester.avatar_url} alt="" className="w-full h-full object-cover" />
            ) : (
              <PixelRobot size={14} />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-foreground truncate">{requester?.full_name || "Builder"}</p>
            {requester?.rating && (
              <div className="flex items-center gap-0.5">
                <Star className="w-2.5 h-2.5 text-yellow-500 fill-yellow-500" />
                <span className="text-[10px] text-muted-foreground">{Number(requester.rating).toFixed(1)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Estimated payout + estimate */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right">
            <p className="text-[9px] uppercase tracking-wider text-muted-foreground font-bold">Est. payout</p>
            <span className="font-pixel text-lg font-bold text-accent">{formatTokens(estTakeHome)}</span>
            <p className="text-[10px] text-muted-foreground">≈ {formatUsdShort(getPriceUsd(estTakeHome))} take-home</p>
            <div className="flex items-center gap-1 justify-end">
              <Clock className="w-2.5 h-2.5 text-muted-foreground" />
              <span className="text-[10px] text-muted-foreground">{typeConfig!.estimate}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Countdown timer for matched requests */}
      {isMatchedToMe && secondsLeft !== null && secondsLeft > 0 && (
        <div className="mt-3 flex items-center gap-2">
          <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
            <motion.div
              className="h-full bg-accent rounded-full"
              initial={{ width: "100%" }}
              animate={{ width: `${(secondsLeft / 60) * 100}%` }}
              transition={{ duration: 1 }}
            />
          </div>
          <span className="text-xs font-bold text-accent tabular-nums">{secondsLeft}s</span>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex items-center gap-2 mt-3">
        <Button
          onClick={() => onAccept(request.id)}
          disabled={isAccepting}
          className="flex-1 rounded-full bg-accent text-white hover:opacity-90 font-pixel text-xs py-2 gap-1.5"
        >
          <PixelLightning size={12} white /> {isAccepting ? "Accepting..." : "Review & accept"}
        </Button>
        <Button
          onClick={() => onPass(request.id)}
          disabled={isPassing}
          variant="outline"
          className="rounded-full text-xs py-2 px-4 gap-1"
        >
          <X className="w-3 h-3" /> Pass
        </Button>
      </div>
    </motion.div>
  );
}
