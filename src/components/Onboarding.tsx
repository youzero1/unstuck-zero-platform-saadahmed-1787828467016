import React, { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "@/lib/router-compat";
import { Bot, BriefcaseBusiness, Gamepad2, Globe, LayoutDashboard, ShoppingCart, Smartphone, Workflow } from "lucide-react";
import PixelMascot from "@/components/PixelMascot";
import { PixelLightning, PixelCompass } from "@/components/PixelIcons";
import { useTheme, Theme } from "@/contexts/ThemeContext";

const TOTAL_STEPS = 5;

const themes: { id: Theme; label: string; colors: string }[] = [
  { id: "light", label: "Light", colors: "bg-white border-gray-300 text-gray-900" },
  { id: "dark", label: "Dark", colors: "bg-gray-900 border-gray-600 text-white" },
  { id: "retro", label: "Retro", colors: "bg-black border-green-400 text-green-400" },
  { id: "terminal", label: "Terminal", colors: "bg-black border-emerald-500 text-emerald-400" },
  { id: "calm", label: "Calm", colors: "bg-stone-100 border-stone-400 text-stone-700" },
];

const requestTypes = ["Bug Fix", "Feature", "UI/UX", "Performance", "Integration", "Architecture", "Deploy", "General"];

const buildGoalOptions = [
  { id: "website", label: "Website", icon: Globe },
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "internal-tool", label: "Internal Tool", icon: Workflow },
  { id: "ai-agent", label: "AI Agent", icon: Bot },
  { id: "marketplace", label: "Marketplace", icon: ShoppingCart },
  { id: "mobile-app", label: "Mobile App", icon: Smartphone },
  { id: "client-project", label: "Client Project", icon: BriefcaseBusiness },
  { id: "game", label: "Game", icon: Gamepad2 },
];

const slideVariants = {
  enter: (dir: number) => ({ x: dir > 0 ? 300 : -300, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir > 0 ? -300 : 300, opacity: 0 }),
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5 } }),
};

interface OnboardingProps {
  onComplete: () => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [selectedMode, setSelectedMode] = useState<"free" | "architect" | null>(null);
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  const next = useCallback(() => {
    if (step < TOTAL_STEPS - 1) {
      setDirection(1);
      setStep((s) => s + 1);
    }
  }, [step]);

  const skip = useCallback(() => {
    onComplete();
  }, [onComplete]);

  const finish = useCallback((dest: string) => {
    if (selectedMode) {
      localStorage.setItem("summon_builder_mode", selectedMode);
    }
    if (selectedGoals.length) {
      localStorage.setItem("summon_build_goals", JSON.stringify(selectedGoals));
    }
    onComplete();
    if (dest === "/builder") navigate("/builder");
  }, [onComplete, navigate, selectedGoals, selectedMode]);

  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-background text-foreground overflow-hidden">
      {/* Skip */}
      <button
        onClick={skip}
        className="absolute top-4 right-4 text-sm text-muted-foreground/60 hover:text-foreground/70 transition font-sans z-10"
      >
        Skip
      </button>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center w-full max-w-lg px-6">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.35, ease: "easeInOut" }}
            className="w-full flex flex-col items-center text-center"
          >
            {step === 0 && <StepWelcome theme={theme} setTheme={setTheme} onNext={next} />}
            {step === 1 && <StepBuildGoals selected={selectedGoals} onChange={setSelectedGoals} onNext={next} />}
            {step === 2 && <StepModes selected={selectedMode} onSelect={setSelectedMode} onNext={next} />}
            {step === 3 && <StepSummonDev onNext={next} />}
            {step === 4 && <StepReady onFinish={finish} />}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Progress dots */}
      <div className="pb-8 flex gap-2">
        {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
          <div
            key={i}
            className={`w-2 h-2 rounded-full transition-all duration-300 ${
              i === step ? "bg-orange-500 scale-125" : "bg-secondary/80"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

/* ── Step 1: Welcome + Theme ───────────────────── */
function StepWelcome({ theme, setTheme, onNext }: { theme: Theme; setTheme: (t: Theme) => void; onNext: () => void }) {
  return (
    <>
      <motion.div custom={0} variants={fadeUp} initial="hidden" animate="visible">
        <PixelMascot mood="waving" size="lg" className="mb-6" />
      </motion.div>
      <motion.h1 custom={1} variants={fadeUp} initial="hidden" animate="visible" className="font-sans text-4xl md:text-5xl font-bold mb-3">
        Welcome to SUMMON
      </motion.h1>
      <motion.p custom={2} variants={fadeUp} initial="hidden" animate="visible" className="text-muted-foreground text-lg mb-8">
        Build with AI. Summon real devs. Ship faster.
      </motion.p>
      <motion.p custom={3} variants={fadeUp} initial="hidden" animate="visible" className="text-muted-foreground/60 text-sm mb-4 font-sans">
        Pick your vibe
      </motion.p>
      <motion.div custom={4} variants={fadeUp} initial="hidden" animate="visible" className="flex flex-wrap justify-center gap-3 mb-10">
        {themes.map((t) => (
          <button
            key={t.id}
            onClick={() => setTheme(t.id)}
            className={`px-4 py-2 rounded-lg border-2 text-sm font-medium transition-all ${t.colors} ${
              theme === t.id ? "ring-2 ring-orange-500 ring-offset-2 ring-offset-background scale-105" : "opacity-70 hover:opacity-100"
            }`}
          >
            {t.label}
          </button>
        ))}
      </motion.div>
      <NextButton onClick={onNext} />
    </>
  );
}

/* ── Step 2: Build Goals ───────────────────────── */
function StepBuildGoals({
  selected,
  onChange,
  onNext,
}: {
  selected: string[];
  onChange: (goals: string[]) => void;
  onNext: () => void;
}) {
  const toggleGoal = (goal: string) => {
    onChange(selected.includes(goal) ? selected.filter((item) => item !== goal) : [...selected, goal]);
  };

  return (
    <>
      <motion.h2 custom={0} variants={fadeUp} initial="hidden" animate="visible" className="font-sans text-3xl md:text-4xl font-bold mb-2">
        What are you here to build?
      </motion.h2>
      <motion.p custom={1} variants={fadeUp} initial="hidden" animate="visible" className="text-muted-foreground/80 mb-8">
        Pick as many as fit. No blank-page tax.
      </motion.p>
      <motion.div custom={2} variants={fadeUp} initial="hidden" animate="visible" className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full mb-4">
        {buildGoalOptions.map(({ id, label, icon: Icon }) => {
          const active = selected.includes(id);
          return (
            <button
              key={id}
              onClick={() => toggleGoal(id)}
              className={`h-24 rounded-xl border-2 px-3 text-sm font-medium transition-all flex flex-col items-center justify-center gap-2 ${
                active
                  ? "border-orange-500 bg-orange-500 text-white shadow-[0_0_24px_rgba(249,115,22,0.24)]"
                  : "border-white/10 bg-white/5 text-muted-foreground hover:border-orange-500/50 hover:text-foreground"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{label}</span>
            </button>
          );
        })}
      </motion.div>
      <motion.p custom={3} variants={fadeUp} initial="hidden" animate="visible" className="text-xs text-muted-foreground/60 mb-10">
        {selected.length ? `${selected.length} selected` : "You can skip this and choose later."}
      </motion.p>
      <NextButton onClick={onNext} />
    </>
  );
}

/* ── Step 3: Building + Architect ───────────── */
function StepModes({ selected, onSelect, onNext }: { selected: string | null; onSelect: (m: "free" | "architect") => void; onNext: () => void }) {
  return (
    <>
      <motion.h2 custom={0} variants={fadeUp} initial="hidden" animate="visible" className="font-sans text-3xl md:text-4xl font-bold mb-2">
        How do you build?
      </motion.h2>
      <motion.p custom={1} variants={fadeUp} initial="hidden" animate="visible" className="text-muted-foreground/80 mb-8">
        Jump straight in, or toggle Architect for guided planning.
      </motion.p>
      <motion.div custom={2} variants={fadeUp} initial="hidden" animate="visible" className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full mb-10">
        <ModeCard
          icon={<PixelLightning size={32} />}
          title="Instant Creation"
          subtitle="Prompt & Build"
          desc="Describe it, get it. Like magic. Perfect for quick ideas and prototypes."
          active={selected === "free"}
          onClick={() => onSelect("free")}
        />
        <ModeCard
          icon={<PixelCompass size={32} />}
          title="Guided Building"
          subtitle="Architect Mode"
          desc="For serious projects. I'll plan phases, ask the right questions, and push back on bad ideas. Like having a senior dev."
          active={selected === "architect"}
          onClick={() => onSelect("architect")}
        />
      </motion.div>
      <NextButton onClick={onNext} />
    </>
  );
}

function ModeCard({ icon, title, subtitle, desc, active, onClick }: {
  icon: React.ReactNode; title: string; subtitle: string; desc: string; active: boolean; onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`p-5 rounded-xl border-2 text-left transition-all ${
        active
          ? "border-orange-500 bg-orange-500/10 scale-[1.02]"
          : "border-white/10 bg-white/5 hover:border-white/20"
      }`}
    >
      <div className="mb-3">{icon}</div>
      <p className="text-xs text-muted-foreground/60 uppercase tracking-wider mb-1">{subtitle}</p>
      <h3 className="font-sans text-xl font-bold mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground/80 leading-relaxed">{desc}</p>
    </button>
  );
}

/* ── Step 3: Summon a Dev ──────────────────────── */
function StepSummonDev({ onNext }: { onNext: () => void }) {
  return (
    <>
      <motion.div custom={0} variants={fadeUp} initial="hidden" animate="visible" className="mb-6">
        <PixelLightning size={48} />
      </motion.div>
      <motion.h2 custom={1} variants={fadeUp} initial="hidden" animate="visible" className="font-sans text-3xl md:text-4xl font-bold mb-3">
        Stuck? Summon a Real Developer
      </motion.h2>
      <motion.p custom={2} variants={fadeUp} initial="hidden" animate="visible" className="text-muted-foreground text-lg mb-6">
        One button summons a vetted developer to your session when you need them.
      </motion.p>
      <motion.div custom={3} variants={fadeUp} initial="hidden" animate="visible" className="flex flex-wrap justify-center gap-2 mb-6">
        {requestTypes.map((t) => (
          <span key={t} className="px-3 py-1 rounded-full bg-secondary text-foreground/70 text-xs font-medium">
            {t}
          </span>
        ))}
      </motion.div>
      <motion.p custom={4} variants={fadeUp} initial="hidden" animate="visible" className="text-muted-foreground/80 mb-2">
        They see your code live. Like pair programming on demand.
      </motion.p>
      <motion.p custom={5} variants={fadeUp} initial="hidden" animate="visible" className="text-orange-400 font-sans text-sm mb-10">
        No other AI builder does this.
      </motion.p>
      <NextButton onClick={onNext} />
    </>
  );
}

/* ── Step 4: Let's Build ───────────────────────── */
function StepReady({ onFinish }: { onFinish: (dest: string) => void }) {
  return (
    <>
      <motion.div custom={0} variants={fadeUp} initial="hidden" animate="visible">
        <PixelMascot mood="happy" size="lg" className="mb-6" />
      </motion.div>
      <motion.h2 custom={1} variants={fadeUp} initial="hidden" animate="visible" className="font-sans text-4xl md:text-5xl font-bold mb-3">
        You're ready!
      </motion.h2>
      <motion.p custom={2} variants={fadeUp} initial="hidden" animate="visible" className="text-muted-foreground text-lg mb-10">
        Let's build your first app right now.
      </motion.p>
      <motion.div custom={3} variants={fadeUp} initial="hidden" animate="visible" className="flex flex-col items-center gap-4">
        <button
          onClick={() => onFinish("/builder")}
          className="px-8 py-3 bg-orange-500 hover:bg-orange-600 text-accent-foreground font-bold rounded-xl text-lg transition-all hover:scale-105 font-sans"
        >
          Start Building
        </button>
        <button
          onClick={() => onFinish("/dashboard")}
          className="text-muted-foreground/60 hover:text-foreground/70 text-sm transition"
        >
          Or explore the dashboard
        </button>
      </motion.div>
    </>
  );
}

/* ── Shared Next Button ────────────────────────── */
function NextButton({ onClick }: { onClick: () => void }) {
  return (
    <motion.div custom={6} variants={fadeUp} initial="hidden" animate="visible">
      <button
        onClick={onClick}
        className="px-8 py-3 bg-secondary hover:bg-secondary/80 text-foreground font-medium rounded-xl transition-all hover:scale-105"
      >
        Next
      </button>
    </motion.div>
  );
}
