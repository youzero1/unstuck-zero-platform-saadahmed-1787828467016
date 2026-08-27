import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import { useChallenges, useMyAttempts, useMyBadges } from "@/hooks/useChallenges";
import { BadgeIcon, BadgeCard } from "@/components/DevBadges";
import { PixelLightning, PixelCheck, PixelKey } from "@/components/PixelIcons";

const fade = {
  hidden: { opacity: 0, y: 12 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.05, duration: 0.4 } }),
};

const SKILLS = ["All", "React", "TypeScript", "Python", "CSS", "Node.js"];

const DIFFICULTY_COLORS: Record<string, string> = {
  basic: "bg-emerald-500/20 text-emerald-400",
  advanced: "bg-yellow-500/20 text-yellow-400",
  elite: "bg-purple-500/20 text-purple-400",
};

const DIFFICULTY_BADGE: Record<string, string> = {
  basic: "verified",
  advanced: "expert",
  elite: "elite",
};

export default function Challenges() {
  const [skillFilter, setSkillFilter] = useState("All");
  const { data: challenges, isLoading } = useChallenges(skillFilter === "All" ? undefined : skillFilter);
  const { data: attempts } = useMyAttempts();
  const { data: badges } = useMyBadges();
  const navigate = useNavigate();

  const passedChallengeIds = new Set(attempts?.filter((a) => a.passed).map((a) => a.challenge_id) || []);

  // 24h cooldown: track last attempt time per challenge
  const lastAttemptTime = new Map<string, Date>();
  for (const a of (attempts || [])) {
    const t = new Date(a.created_at);
    const existing = lastAttemptTime.get(a.challenge_id);
    if (!existing || t > existing) lastAttemptTime.set(a.challenge_id, t);
  }
  const COOLDOWN_MS = 24 * 60 * 60 * 1000; // 24 hours
  const now = Date.now();
  const isOnCooldown = (challengeId: string) => {
    const last = lastAttemptTime.get(challengeId);
    if (!last) return false;
    return (now - last.getTime()) < COOLDOWN_MS;
  };
  const cooldownRemaining = (challengeId: string) => {
    const last = lastAttemptTime.get(challengeId);
    if (!last) return "";
    const remaining = COOLDOWN_MS - (now - last.getTime());
    if (remaining <= 0) return "";
    const hours = Math.ceil(remaining / (60 * 60 * 1000));
    return `${hours}h`;
  };

  return (
    <div className="p-4 md:p-10 max-w-[1200px] mx-auto">
      <motion.div initial="hidden" animate="visible" variants={fade} custom={0}>
        <h1 className="font-pixel text-xl md:text-3xl font-bold mb-1 text-foreground">Skill Challenges</h1>
        <p className="text-muted-foreground text-sm mb-8">Prove your skills. Earn badges. Stand out.</p>
      </motion.div>

      {/* Badges earned */}
      {badges && badges.length > 0 && (
        <motion.div initial="hidden" animate="visible" variants={fade} custom={0.5} className="mb-8">
          <h2 className="font-pixel text-sm font-bold text-foreground mb-3 flex items-center gap-2">
            <PixelKey size={14} /> Your Badges
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {badges.map((b) => <BadgeCard key={b.id} badge={b} />)}
          </div>
        </motion.div>
      )}

      {/* Skill filter */}
      <motion.div initial="hidden" animate="visible" variants={fade} custom={1} className="flex flex-wrap gap-2 mb-6">
        {SKILLS.map((s) => (
          <button
            key={s}
            onClick={() => setSkillFilter(s)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
              skillFilter === s ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            {s}
          </button>
        ))}
      </motion.div>

      {isLoading ? (
        <div className="text-center py-10 text-muted-foreground">Loading challenges...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(challenges || []).map((c, i) => {
            const passed = passedChallengeIds.has(c.id);
            return (
              <motion.div
                key={c.id}
                initial="hidden"
                animate="visible"
                variants={fade}
                custom={i + 2}
                className={`editorial-card-hover p-5 ${passed ? "border-emerald-500/30" : ""}`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${DIFFICULTY_COLORS[c.difficulty]}`}>
                    {c.difficulty.toUpperCase()}
                  </span>
                  <div className="flex items-center gap-2">
                    {passed && <PixelCheck size={16} className="text-emerald-500" />}
                    <BadgeIcon tier={DIFFICULTY_BADGE[c.difficulty] || "verified"} size={16} />
                  </div>
                </div>

                <h3 className="font-pixel text-sm font-bold text-foreground mb-1">{c.title}</h3>
                <p className="text-xs text-muted-foreground mb-1">{c.skill}</p>
                <p className="text-xs text-muted-foreground mb-4 line-clamp-2">{c.description}</p>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <PixelLightning size={12} />
                    {Math.floor(c.time_limit_seconds / 60)}:{(c.time_limit_seconds % 60).toString().padStart(2, "0")}
                  </span>
                  {isOnCooldown(c.id) && !passed ? (
                    <span className="text-[10px] text-muted-foreground">
                      Retry in {cooldownRemaining(c.id)}
                    </span>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() => navigate(`/challenges/${c.id}`)}
                      className="rounded-full bg-accent text-accent-foreground hover:opacity-90 text-xs"
                      disabled={isOnCooldown(c.id) && !passed}
                    >
                      {passed ? "Retake" : "Start"}
                    </Button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
