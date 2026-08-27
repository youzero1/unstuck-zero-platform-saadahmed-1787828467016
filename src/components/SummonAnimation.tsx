import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PixelLightning } from "@/components/PixelIcons";
import PixelMascot from "@/components/PixelMascot";
import avatar1 from "@/assets/dev-avatar-1.jpg";
import avatar2 from "@/assets/dev-avatar-2.jpg";
import avatar3 from "@/assets/dev-avatar-3.jpg";

/**
 * Hyper-explicit hero animation that visualises a REAL HUMAN developer
 * being summoned into the user's live coding session.
 */

const devs = [
  {
    name: "Sarah K.",
    role: "React + TS",
    img: avatar1,
    credential: "ex-Stripe",
    rating: "4.9",
    sessions: 212,
  },
  { name: "Marcus", role: "Full-stack", img: avatar2, credential: "ex-Vercel", rating: "4.9", sessions: 184 },
  { name: "Mei", role: "Supabase", img: avatar3, credential: "ex-Linear", rating: "5.0", sessions: 96 },
];

const PHASES = ["coding", "stuck", "summoning", "matched", "pairing"] as const;
type Phase = (typeof PHASES)[number];
const DURATIONS: Record<Phase, number> = {
  coding: 2000,
  stuck: 2000,
  summoning: 2600,
  matched: 2400,
  pairing: 3000,
};

const STEPS: { phase: Phase; label: string }[] = [
  { phase: "coding", label: "1. AI builds" },
  { phase: "stuck", label: "2. AI gets stuck" },
  { phase: "summoning", label: "3. Summoning human" },
  { phase: "matched", label: "4. Real dev joins" },
  { phase: "pairing", label: "5. Fixed together" },
];

export default function SummonAnimation() {
  // Lead with the payoff: open on "matched" so visitors see the human first.
  const [phase, setPhase] = useState<Phase>("matched");
  const [elapsed, setElapsed] = useState(0); // seconds since "summoning" started

  useEffect(() => {
    const t = setTimeout(() => {
      const i = PHASES.indexOf(phase);
      setPhase(PHASES[(i + 1) % PHASES.length]!);
    }, DURATIONS[phase]);
    return () => clearTimeout(t);
  }, [phase]);

  // Live timer: starts at 0 when summoning kicks off, freezes at "matched in X seconds"
  useEffect(() => {
    if (phase === "coding" || phase === "stuck") {
      setElapsed(0);
      return;
    }
    if (phase === "summoning") {
      setElapsed(0);
      const id = setInterval(() => setElapsed((s) => s + 1), 1000);
      return () => clearInterval(id);
    }
    return undefined;
  }, [phase]);

  const matchedDev = devs[0]!;
  const currentStepIdx = PHASES.indexOf(phase);
  const timerLabel = phase === "summoning" ? `0:${String(elapsed).padStart(2, "0")}` : "0:18";

  return (
    <div className="w-full min-w-0 overflow-hidden rounded-2xl border-2 border-border bg-card shadow-2xl shadow-accent/10">
      {/* Explicit caption above the window */}
      <div className="bg-accent px-3 py-2.5 text-center text-[10px] font-semibold leading-4 tracking-wide text-accent-foreground sm:px-4 sm:text-sm">
        <span className="sm:hidden">REAL HUMAN DEV JOINS LIVE</span>
        <span className="hidden sm:inline">WATCH A REAL HUMAN DEV GET SUMMONED INTO A LIVE AI SESSION</span>
      </div>

      {/* Title bar */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border bg-secondary/60">
        <div className="w-3 h-3 rounded-full bg-red-400/80" />
        <div className="w-3 h-3 rounded-full bg-yellow-400/80" />
        <div className="w-3 h-3 rounded-full bg-green-400/80" />
        <span className="ml-3 text-xs text-muted-foreground font-mono">SUMMON Builder</span>
        <div className="ml-auto hidden items-center gap-1.5 sm:flex">
          <span className={`w-2 h-2 rounded-full ${phase === "matched" || phase === "pairing" ? "bg-green-500" : "bg-muted-foreground/40"} ${phase === "summoning" ? "animate-pulse" : ""}`} />
          <span className="text-[10px] text-muted-foreground font-mono">
            {phase === "matched" || phase === "pairing" ? "2 humans in session" : "1 in session"}
          </span>
        </div>
      </div>

      {/* Step tracker, always visible so the journey is unmistakable */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-border bg-background px-3 py-2">
        {STEPS.map((s, i) => {
          const active = i === currentStepIdx;
          const done = i < currentStepIdx;
          return (
            <div key={s.phase} className="flex items-center gap-1 flex-shrink-0">
              <span
                className={`px-2 py-1 rounded-md text-[10px] sm:text-[11px] font-mono whitespace-nowrap transition-all ${
                  active
                    ? "bg-accent text-accent-foreground font-bold scale-105"
                    : done
                    ? "bg-accent/20 text-accent"
                    : "text-muted-foreground/60"
                }`}
              >
                {s.label}
              </span>
              {i < STEPS.length - 1 && <span className="text-muted-foreground/40 text-xs">›</span>}
            </div>
          );
        })}
      </div>

      {/* Stage */}
      <div className="relative h-[340px] sm:h-[380px] overflow-hidden">
        {/* Faux code background */}
        <div className="absolute inset-0 p-5 font-mono text-[11px] sm:text-xs leading-relaxed text-muted-foreground/70 select-none">
          <div><span className="text-accent">function</span> <span className="text-foreground">WeeklyChart</span>() {"{"}</div>
          <div className="pl-4"><span className="text-accent">const</span> data = useFitnessData();</div>
          <div className="pl-4"><span className="text-accent">return</span> (</div>
          <div className="pl-8">&lt;Chart data={"{data}"} /&gt;</div>
          <div className="pl-4">);</div>
          <div>{"}"}</div>
          <div className="mt-2">
            <AnimatePresence>
              {phase === "stuck" && (
                <motion.div key="err" initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="text-red-500 font-medium">
                  ✕ TypeError: Cannot read properties of undefined (reading 'map')
                </motion.div>
              )}
              {phase === "pairing" && (
                <motion.div key="fix" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-green-500 font-medium">
                  ✓ Fixed by {matchedDev.name} (human), added null guard on data
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Single "human dev available" indicator, top right */}
        <div className="absolute top-3 right-3">
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-background/95 border border-border shadow-xs">
            <span className="relative flex w-2 h-2">
              <span className="absolute inset-0 rounded-full bg-green-500 animate-ping opacity-75" />
              <span className="relative rounded-full w-2 h-2 bg-green-500" />
            </span>
            <span className="text-[10px] font-mono text-foreground">HUMAN DEV AVAILABLE</span>
          </div>
        </div>

        {/* SUMMONING, big radar + searching avatars + label */}
        <AnimatePresence>
          {phase === "summoning" && (
            <motion.div
              key="summon"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center bg-background/60 backdrop-blur-[2px]"
            >
              <div className="relative w-40 h-40 flex items-center justify-center">
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0.6, scale: 0.3 }}
                    animate={{ opacity: 0, scale: 2.2 }}
                    transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.5, ease: "easeOut" }}
                    className="absolute w-24 h-24 rounded-full border-2 border-accent"
                  />
                ))}
                <motion.img
                  key={matchedDev.name}
                  src={matchedDev.img}
                  alt={matchedDev.name}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 200 }}
                  className="relative w-14 h-14 rounded-full ring-2 ring-accent object-cover shadow-lg"
                />
              </div>
              <div className="mt-3 px-3 py-1.5 rounded-full bg-accent text-accent-foreground text-xs font-bold flex items-center gap-1.5">
                <PixelLightning size={10} white /> SUMMONING · {timerLabel}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* MATCHED, big celebratory reveal of the human */}
        <AnimatePresence>
          {phase === "matched" && (
            <motion.div
              key="matched"
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 200, damping: 18 }}
              className="absolute inset-0 flex flex-col items-center justify-center bg-background/85 backdrop-blur-xs"
            >
              <div className="text-[10px] font-mono text-accent tracking-widest mb-2 font-bold">MATCHED IN 0:18</div>
              <div className="relative">
                <img
                  src={matchedDev.img}
                  alt={matchedDev.name}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-full ring-4 ring-accent object-cover shadow-2xl shadow-accent/30"
                />
                <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-green-500 ring-4 ring-background flex items-center justify-center">
                  <span className="text-[10px] text-white font-bold">✓</span>
                </span>
              </div>
              <div className="mt-3 text-base sm:text-lg font-bold text-foreground">{matchedDev.name} joined your session</div>
              <div className="text-xs text-muted-foreground">{matchedDev.role} · {matchedDev.credential} · Verified</div>
              <div className="mt-1.5 flex items-center gap-1 text-xs font-mono text-foreground">
                <span className="text-yellow-500">★</span>
                <span className="font-bold">{matchedDev.rating}</span>
                <span className="text-muted-foreground">({matchedDev.sessions} sessions)</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* PAIRING, docked avatar + live human cursor */}
        <AnimatePresence>
          {phase === "pairing" && (
            <>
              <motion.div
                key="dock"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="absolute top-3 left-3 flex items-center gap-2 pl-1 pr-3 py-1 rounded-full bg-background border-2 border-accent shadow-lg"
              >
                <img src={matchedDev.img} alt={matchedDev.name} className="w-7 h-7 rounded-full object-cover" />
                <span className="text-xs font-semibold text-foreground">{matchedDev.name}</span>
                <span className="text-[10px] text-green-600 font-medium">LIVE</span>
              </motion.div>
              <motion.div
                key="cursor"
                initial={{ opacity: 0, x: 40, y: 30 }}
                animate={{ opacity: 1, x: [40, 180, 120, 220], y: [30, 60, 110, 90] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 2.6, times: [0, 0.3, 0.6, 1] }}
                className="absolute top-16 left-5 pointer-events-none"
              >
                <svg width="16" height="20" viewBox="0 0 14 18" className="drop-shadow-md">
                  <path d="M0 0 L0 14 L4 11 L7 17 L9 16 L6 10 L11 10 Z" fill="hsl(var(--accent))" stroke="white" strokeWidth="0.8" />
                </svg>
                <span className="ml-3 inline-block px-1.5 py-0.5 rounded-[0.25rem] text-[10px] font-bold bg-accent text-accent-foreground">
                  {matchedDev.name} (human)
                </span>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Summon mascot - bottom left, always visible */}
        <div className="absolute left-5 bottom-5 flex items-end gap-2 z-10">
          <PixelMascot size="sm" mood={phase === "stuck" ? "thinking" : phase === "coding" ? "building" : "waving"} />
          <AnimatePresence mode="wait">
            <motion.div
              key={phase}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.25 }}
              className="mb-1 px-2.5 py-1.5 rounded-lg bg-secondary border border-border text-[11px] sm:text-xs text-foreground whitespace-nowrap shadow-xs"
            >
              {phase === "coding" && "Summon is building..."}
              {phase === "stuck" && "Summon: I'm stuck. Calling a human."}
              {phase === "summoning" && "Finding a real developer..."}
              {phase === "matched" && `${matchedDev.name} (real person) is here!`}
              {phase === "pairing" && `Pairing live with ${matchedDev.name}`}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="flex flex-col items-start gap-2 border-t border-border bg-secondary/40 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <span className="text-xs text-muted-foreground">
          {phase === "pairing" ? "Live human + AI pair session" : phase === "matched" ? "Human dev connected" : "Live preview updating..."}
        </span>
        <motion.button
          animate={
            phase === "stuck"
              ? { scale: [1, 1.1, 1], boxShadow: ["0 0 0 0 rgba(249,115,22,0.7)", "0 0 0 14px rgba(249,115,22,0)", "0 0 0 0 rgba(249,115,22,0)"] }
              : { scale: 1 }
          }
          transition={{ duration: 1.2, repeat: phase === "stuck" ? Infinity : 0 }}
          className="flex max-w-full items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 text-xs font-semibold text-accent-foreground"
        >
          <PixelLightning size={10} white /> Summon a human dev
        </motion.button>
      </div>
    </div>
  );
}
