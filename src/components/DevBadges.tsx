import React from "react";
import { motion } from "framer-motion";
import type { DevBadge } from "@/hooks/useChallenges";

const px = 2;

function grid(rows: number[][], color1 = "#F97316", color2 = "currentColor"): string {
  const parts: string[] = [];
  rows.forEach((row, y) => {
    row.forEach((val, x) => {
      if (val === 0) return;
      const c = val === 1 ? color1 : color2;
      parts.push(`${x * px}px ${y * px}px 0 0 ${c}`);
    });
  });
  return parts.join(",");
}

function PixelBadgeIcon({ shadows, size = 16, className = "" }: { shadows: string; size?: number; className?: string }) {
  const scale = size / 16;
  return (
    <span className={`inline-block shrink-0 ${className}`} style={{ width: size, height: size, position: "relative" }}>
      <span style={{
        position: "absolute", top: 0, left: 0, width: px, height: px,
        boxShadow: shadows, transform: `scale(${scale})`, transformOrigin: "top left",
      }} />
    </span>
  );
}

// Shield (verified)
const shieldShadow = grid([
  [0,0,1,1,1,1,0,0],
  [0,1,1,1,1,1,1,0],
  [1,1,1,2,2,1,1,1],
  [1,1,1,2,2,1,1,1],
  [1,1,1,1,1,1,1,1],
  [0,1,1,1,1,1,1,0],
  [0,0,1,1,1,1,0,0],
  [0,0,0,1,1,0,0,0],
]);

// Star (expert)
const starShadow = grid([
  [0,0,0,1,1,0,0,0],
  [0,0,0,1,1,0,0,0],
  [1,1,1,1,1,1,1,1],
  [0,1,1,1,1,1,1,0],
  [0,0,1,1,1,1,0,0],
  [0,1,1,0,0,1,1,0],
  [1,1,0,0,0,0,1,1],
  [1,0,0,0,0,0,0,1],
]);

// Crown (elite)
const crownShadow = grid([
  [0,1,0,0,0,0,1,0],
  [0,1,0,1,1,0,1,0],
  [0,1,1,1,1,1,1,0],
  [0,1,1,1,1,1,1,0],
  [0,1,1,1,1,1,1,0],
  [1,1,1,1,1,1,1,1],
  [1,1,1,1,1,1,1,1],
  [0,0,0,0,0,0,0,0],
]);

const tierConfig: Record<string, { shadow: string; label: string; color: string }> = {
  verified: { shadow: shieldShadow, label: "Verified", color: "text-emerald-500" },
  expert: { shadow: starShadow, label: "Expert", color: "text-yellow-500" },
  elite: { shadow: crownShadow, label: "Elite", color: "text-purple-400" },
};

export function BadgeIcon({ tier, size = 16, className = "" }: { tier: string; size?: number; className?: string }) {
  const config = tierConfig[tier] ?? tierConfig["verified"]!;
  return <PixelBadgeIcon shadows={config.shadow} size={size} className={`${config.color} ${className}`} />;
}

export function BadgeRow({ badges, size = 20 }: { badges: DevBadge[]; size?: number }) {
  if (!badges.length) return null;
  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {badges.map((b) => (
        <motion.div
          key={b.id}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 400, damping: 15 }}
          title={`${b.skill}, ${tierConfig[b.tier]?.label || b.tier}`}
        >
          <BadgeIcon tier={b.tier} size={size} />
        </motion.div>
      ))}
    </div>
  );
}

export function BadgeCard({ badge }: { badge: DevBadge }) {
  const config = tierConfig[badge.tier] ?? tierConfig["verified"]!;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="editorial-card p-4 flex items-center gap-3"
    >
      <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
        <BadgeIcon tier={badge.tier} size={24} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-foreground">{badge.skill}</p>
        <p className={`text-xs font-bold ${config.color}`}>{config.label}</p>
      </div>
      <span className="text-xs text-muted-foreground">
        {new Date(badge.earned_at).toLocaleDateString()}
      </span>
    </motion.div>
  );
}

export function SkillBadgeTag({ skill, badges }: { skill: string; badges: DevBadge[] }) {
  const badge = badges.find((b) => b.skill === skill);
  if (!badge) return null;
  const config = tierConfig[badge.tier] ?? tierConfig["verified"]!;
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-bold ${config.color}`}>
      <BadgeIcon tier={badge.tier} size={12} />
      {config.label}
    </span>
  );
}
