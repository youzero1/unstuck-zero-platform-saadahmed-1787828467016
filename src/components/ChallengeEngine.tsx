import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "@/lib/router-compat";
import { motion, AnimatePresence } from "framer-motion";
import { EditorView, basicSetup } from "codemirror";
import { javascript } from "@codemirror/lang-javascript";
import { css } from "@codemirror/lang-css";
import { oneDark } from "@codemirror/theme-one-dark";
import { EditorState } from "@codemirror/state";
import { Button } from "@/components/ui/button";
import { useChallenge, useSubmitChallenge } from "@/hooks/useChallenges";
import { BadgeIcon } from "@/components/DevBadges";
import { PixelCheck, PixelLightning } from "@/components/PixelIcons";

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

// Anti-cheat hook
function useAntiCheat() {
  const pasteCountRef = useRef(0);
  const focusLostCountRef = useRef(0);
  const keystrokesRef = useRef(0);
  const backspacesRef = useRef(0);
  const charTimestampsRef = useRef<number[]>([]);
  const [pasteCount, setPasteCount] = useState(0);
  const [focusLostCount, setFocusLostCount] = useState(0);
  const [pasteWarning, setPasteWarning] = useState(false);
  const [focusWarning, setFocusWarning] = useState(false);
  const [flashRed, setFlashRed] = useState(false);

  const triggerFlash = useCallback(() => {
    setFlashRed(true);
    setTimeout(() => setFlashRed(false), 600);
  }, []);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        focusLostCountRef.current++;
        setFocusLostCount(focusLostCountRef.current);
        setFocusWarning(true);
        triggerFlash();
      }
    };
    const handleBlur = () => {
      focusLostCountRef.current++;
      setFocusLostCount(focusLostCountRef.current);
      setFocusWarning(true);
      triggerFlash();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleBlur);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleBlur);
    };
  }, [triggerFlash]);

  const onPaste = useCallback(() => {
    pasteCountRef.current++;
    setPasteCount(pasteCountRef.current);
    setPasteWarning(true);
    triggerFlash();
    setTimeout(() => setPasteWarning(false), 5000);
  }, [triggerFlash]);

  const onKeystroke = useCallback((isBackspace: boolean) => {
    keystrokesRef.current++;
    if (isBackspace) backspacesRef.current++;
    charTimestampsRef.current.push(Date.now());
    if (charTimestampsRef.current.length > 200) {
      charTimestampsRef.current = charTimestampsRef.current.slice(-200);
    }
  }, []);

  const getMetadata = useCallback(() => {
    const timestamps = charTimestampsRef.current;
    let avgCharsPerSecond = 0;
    if (timestamps.length > 1) {
      const totalTime = (timestamps[timestamps.length - 1]! - timestamps[0]!) / 1000;
      avgCharsPerSecond = totalTime > 0 ? Math.round((timestamps.length / totalTime) * 100) / 100 : 0;
    }
    return {
      pasteCount: pasteCountRef.current,
      focusLostCount: focusLostCountRef.current,
      keystrokeMetadata: {
        totalKeystrokes: keystrokesRef.current,
        backspaces: backspacesRef.current,
        avgCharsPerSecond,
      },
    };
  }, []);

  return { pasteCount, focusLostCount, pasteWarning, focusWarning, flashRed, onPaste, onKeystroke, getMetadata };
}

function Timer({ seconds, onExpire }: { seconds: number; onExpire: () => void }) {
  const [remaining, setRemaining] = useState(seconds);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  useEffect(() => { setRemaining(seconds); }, [seconds]);

  useEffect(() => {
    if (remaining <= 0) { onExpireRef.current(); return; }
    const t = setTimeout(() => setRemaining((r) => r - 1), 1000);
    return () => clearTimeout(t);
  }, [remaining]);

  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;
  const pct = (remaining / seconds) * 100;
  const isLow = remaining < 30;

  return (
    <div className="flex items-center gap-3">
      <div className="relative w-full h-2 bg-muted rounded-full overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${isLow ? "bg-red-500" : "bg-accent"}`}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>
      <span className={`font-pixel text-sm min-w-[60px] text-right ${isLow ? "text-red-500 animate-pulse" : "text-foreground"}`}>
        {mins}:{secs.toString().padStart(2, "0")}
      </span>
    </div>
  );
}

function PixelConfetti() {
  const particles = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    delay: Math.random() * 0.5,
    duration: 1 + Math.random() * 1.5,
    color: ["#F97316", "#10B981", "#8B5CF6", "#EAB308", "#EC4899"][i % 5],
  }));

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute w-2 h-2"
          style={{ left: `${p.x}%`, top: -10, backgroundColor: p.color }}
          initial={{ y: 0, opacity: 1, rotate: 0 }}
          animate={{ y: "100vh", opacity: 0, rotate: 720 }}
          transition={{ duration: p.duration, delay: p.delay, ease: "easeIn" }}
        />
      ))}
    </div>
  );
}

// Violation counter badge, always visible, bold
function ViolationBadge({ label, count, color }: { label: string; count: number; color: "red" | "yellow" }) {
  if (count === 0) return null;
  const bg = color === "red" ? "bg-red-600" : "bg-yellow-500";
  const text = color === "red" ? "text-white" : "text-black";
  return (
    <motion.div
      initial={{ scale: 0.5, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full ${bg} ${text} text-xs font-bold shadow-lg`}
    >
      <span className="w-2 h-2 rounded-full bg-white/80 animate-pulse" />
      {label}: {count}
    </motion.div>
  );
}

// Rules sidebar panel during challenge
function RulesPanel({ pasteCount, focusLostCount }: { pasteCount: number; focusLostCount: number }) {
  const rules = [
    { text: "Write your own code", icon: "✍️", ok: pasteCount === 0 },
    { text: "Do not paste from outside", icon: "🚫", ok: pasteCount === 0 },
    { text: "Stay on this tab", icon: "👁️", ok: focusLostCount === 0 },
    { text: "No external help / AI", icon: "🤖", ok: true },
    { text: "Activity is recorded", icon: "📊", ok: true },
  ];

  return (
    <div className="editorial-card p-4 border-2 border-dashed border-red-500/30">
      <h4 className="font-pixel text-xs font-bold text-red-500 uppercase tracking-widest mb-3">
        Challenge Rules
      </h4>
      <div className="space-y-2">
        {rules.map((r, i) => (
          <div key={i} className={`flex items-center gap-2 text-xs ${r.ok ? "text-muted-foreground" : "text-red-500 font-bold"}`}>
            <span className="text-sm">{r.icon}</span>
            <span>{r.text}</span>
            {!r.ok && <span className="ml-auto text-red-500 font-bold">VIOLATED</span>}
          </div>
        ))}
      </div>
      {(pasteCount > 0 || focusLostCount > 0) && (
        <div className="mt-3 pt-3 border-t border-red-500/20">
          <p className="text-[10px] text-red-400 font-medium">
            Violations are recorded and visible to clients when they review your profile.
          </p>
        </div>
      )}
    </div>
  );
}

export default function ChallengeEngine() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: challenge, isLoading } = useChallenge(id || "");
  const submit = useSubmitChallenge();

  const [code, setCode] = useState("");
  const [started, setStarted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showSuccessScreen, setShowSuccessScreen] = useState(false);
  const startTimeRef = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);

  const antiCheat = useAntiCheat();

  useEffect(() => {
    if (challenge) setCode(challenge.starter_code);
  }, [challenge]);

  useEffect(() => {
    if (!containerRef.current || !started) return;

    const lang = challenge?.skill === "CSS" ? css() : javascript({ typescript: challenge?.skill === "TypeScript" });

    const state = EditorState.create({
      doc: code,
      extensions: [
        basicSetup,
        lang,
        oneDark,
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            setCode(update.state.doc.toString());
            update.transactions.forEach((tr) => {
              if (tr.isUserEvent("input")) {
                tr.changes.iterChanges((_fromA, _toA, _fromB, _toB, inserted) => {
                  const text = inserted.toString();
                  for (let i = 0; i < text.length; i++) {
                    antiCheat.onKeystroke(false);
                  }
                });
              }
              if (tr.isUserEvent("delete")) {
                antiCheat.onKeystroke(true);
              }
            });
          }
        }),
        EditorView.domEventHandlers({
          paste: () => { antiCheat.onPaste(); return false; },
          keydown: (e) => {
            if (e.key === "Backspace" || e.key === "Delete") antiCheat.onKeystroke(true);
            return false;
          },
        }),
        EditorView.theme({
          "&": { height: "100%", fontSize: "14px" },
          ".cm-scroller": { overflow: "auto" },
        }),
      ],
    });

    viewRef.current = new EditorView({ state, parent: containerRef.current });
    return () => { viewRef.current?.destroy(); };
  }, [started, challenge?.skill]);

  const handleStart = () => {
    setStarted(true);
    startTimeRef.current = Date.now();
  };

  const handleSubmit = useCallback(async () => {
    if (submitted || !challenge) return;
    setSubmitted(true);
    const timeTaken = Math.round((Date.now() - startTimeRef.current) / 1000);
    const metadata = antiCheat.getMetadata();

    try {
      const res = await submit.mutateAsync({
        challengeId: challenge.id,
        code,
        timeTaken,
        pasteCount: metadata.pasteCount,
        focusLostCount: metadata.focusLostCount,
        keystrokeMetadata: metadata.keystrokeMetadata,
      });
      setResult(res);
      if (res.passed) {
        setShowConfetti(true);
        setShowSuccessScreen(true);
        setTimeout(() => setShowConfetti(false), 4000);
      }
    } catch (err: any) {
      setResult({ passed: false, score: 0, results: [{ test: "Submission", passed: false, expected: "Success", got: err.message }] });
    }
  }, [challenge, code, submitted, submit, antiCheat]);

  const handleRetry = () => {
    setSubmitted(false);
    setResult(null);
    if (challenge) setCode(challenge.starter_code);
    startTimeRef.current = Date.now();
  };

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-[400px] text-muted-foreground">Loading challenge...</div>;
  }

  if (!challenge) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <p className="text-muted-foreground">Challenge not found.</p>
        <Button onClick={() => navigate("/challenges")} variant="outline" className="rounded-full">Back to Challenges</Button>
      </div>
    );
  }

  // Pre-start screen, with prominent rules
  if (!started) {
    return (
      <div className="p-4 md:p-10 max-w-3xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="editorial-card p-8">
          <div className="flex justify-center mb-4">
            <BadgeIcon tier={DIFFICULTY_BADGE[challenge.difficulty] || "verified"} size={48} />
          </div>
          <div className="text-center">
            <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold mb-3 ${DIFFICULTY_COLORS[challenge.difficulty]}`}>
              {challenge.difficulty.toUpperCase()}
            </span>
            <h1 className="font-pixel text-2xl md:text-3xl font-bold text-foreground mb-2">{challenge.title}</h1>
            <p className="text-muted-foreground mb-2">{challenge.skill}</p>
            <p className="text-sm text-muted-foreground mb-4 max-w-lg mx-auto">{challenge.description}</p>
          </div>

          {/* RULES BOX, full red, impossible to miss */}
          <div className="my-6 p-6 rounded-xl bg-red-600 text-white">
            <h3 className="font-pixel text-base font-bold text-center uppercase tracking-widest mb-5">
              Rules, Read Before Starting
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { num: "1", title: "No Copy & Paste", desc: "Write every line yourself. All pastes are counted." },
                { num: "2", title: "Stay On This Tab", desc: "Every tab switch is detected and recorded." },
                { num: "3", title: "No AI or External Help", desc: "No ChatGPT, Copilot, or Googling answers." },
                { num: "4", title: "Everything Is Tracked", desc: "Keystrokes, timing, pastes, focus, all recorded." },
              ].map((rule, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-white/10">
                  <span className="font-pixel text-lg font-bold text-white/80 mt-0.5">{rule.num}</span>
                  <div>
                    <p className="text-sm font-bold text-white">{rule.title}</p>
                    <p className="text-xs text-red-100">{rule.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-3 border-t border-white/20 text-center">
              <p className="text-xs text-red-100">
                Violations won't block your submission, but <strong className="text-white">clients see your integrity score</strong> when deciding who to hire.
              </p>
            </div>
          </div>

          <div className="text-center">
            <p className="text-xs text-muted-foreground/70 italic mb-2">Variables and test cases are randomized for each attempt</p>
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mb-6">
              <PixelLightning size={14} white />
              <span>Time limit: {Math.floor(challenge.time_limit_seconds / 60)}:{(challenge.time_limit_seconds % 60).toString().padStart(2, "0")}</span>
            </div>
            <Button onClick={handleStart} size="lg" className="rounded-full bg-accent text-accent-foreground hover:opacity-90 font-pixel text-base px-10 gap-2">
              <PixelLightning size={16} white /> I Understand, Start Challenge
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  // FULL SUCCESS SCREEN, badge focused, then prompt next challenge
  if (showSuccessScreen && result?.passed) {
    const badgeTier = result.badge?.tier || DIFFICULTY_BADGE[challenge.difficulty] || "verified";
    const badgeLabel = result.badge
      ? `${result.badge.skill} ${result.badge.tier.charAt(0).toUpperCase() + result.badge.tier.slice(1)}`
      : `${challenge.skill} ${challenge.difficulty.charAt(0).toUpperCase() + challenge.difficulty.slice(1)}`;
    const isClean = antiCheat.pasteCount === 0 && antiCheat.focusLostCount === 0;

    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        {showConfetti && <PixelConfetti />}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", damping: 15, stiffness: 200 }}
          className="max-w-md w-full text-center"
        >
          {/* Badge, the hero */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", delay: 0.2, damping: 10 }}
            className="mb-4"
          >
            <div className="inline-flex items-center justify-center w-28 h-28 rounded-full bg-accent/10 border-4 border-accent/30 shadow-[0_0_40px_rgba(249,115,22,0.2)]">
              <BadgeIcon tier={badgeTier} size={64} />
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
            <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Badge Earned</p>
            <h1 className="font-pixel text-2xl md:text-3xl font-bold text-accent mb-1">
              {badgeLabel}
            </h1>
            <p className="text-sm text-muted-foreground mb-1">{challenge.title}</p>
            <p className="font-pixel text-lg text-emerald-400 mb-1">{result.score}/100, Passed</p>
            {isClean ? (
              <p className="text-xs text-emerald-400 font-medium mb-6">Clean run, no violations detected</p>
            ) : (
              <p className="text-xs text-yellow-400 font-medium mb-6">
                {antiCheat.pasteCount > 0 ? `${antiCheat.pasteCount} paste(s)` : ""}
                {antiCheat.pasteCount > 0 && antiCheat.focusLostCount > 0 ? " · " : ""}
                {antiCheat.focusLostCount > 0 ? `${antiCheat.focusLostCount} tab switch(es)` : ""} recorded
              </p>
            )}
          </motion.div>

          {/* Prompt: keep going */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="editorial-card p-5 mb-6 text-left"
          >
            <p className="font-pixel text-sm font-bold text-foreground mb-2">Keep going!</p>
            <p className="text-xs text-muted-foreground mb-4">
              Every badge you earn shows on your profile. Clients see your skills and integrity when deciding who to summon. More badges = more trust = more work.
            </p>
            <Button
              onClick={() => navigate("/challenges")}
              className="w-full rounded-full bg-accent text-accent-foreground hover:opacity-90 font-pixel gap-2"
            >
              <PixelLightning size={14} white /> Take Next Challenge
            </Button>
          </motion.div>

          {/* Secondary actions */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.0 }}
            className="flex gap-3 justify-center"
          >
            <Button onClick={() => navigate("/dev-portal")} variant="outline" className="rounded-full text-sm">
              View All My Badges
            </Button>
            <Button onClick={() => { setShowSuccessScreen(false); handleRetry(); }} variant="ghost" className="rounded-full text-sm text-muted-foreground">
              Retake
            </Button>
          </motion.div>
        </motion.div>
      </div>
    );
  }

  // FULL FAILURE SCREEN
  if (submitted && result && !result.passed) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", damping: 15 }}
            className="mb-4"
          >
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-red-500/10 border-2 border-red-500/30">
              <span className="font-pixel text-3xl text-red-400">X</span>
            </div>
          </motion.div>

          <h1 className="font-pixel text-2xl font-bold text-foreground mb-1">Not quite!</h1>
          <p className="text-sm text-muted-foreground mb-1">{challenge.title}</p>
          <p className="font-pixel text-lg text-red-400 mb-6">{result.score}/100</p>

          {/* Test results */}
          <div className="editorial-card p-4 mb-6 text-left">
            <p className="font-pixel text-xs font-bold text-foreground mb-3">What went wrong</p>
            <div className="space-y-2">
              {result.results?.map((r: any, i: number) => (
                <div key={i} className={`p-2.5 rounded-lg text-xs ${r.passed ? "bg-emerald-500/5 text-emerald-400" : "bg-red-500/5 text-red-400"}`}>
                  <div className="flex items-center gap-2">
                    <span className={`w-1.5 h-1.5 rounded-full ${r.passed ? "bg-emerald-500" : "bg-red-500"}`} />
                    <span className="font-medium">{r.test}</span>
                    <span className="ml-auto font-bold">{r.passed ? "PASS" : "FAIL"}</span>
                  </div>
                  {!r.passed && (
                    <div className="mt-1 pl-4 text-muted-foreground">
                      <p>Expected: <code className="text-foreground">{r.expected}</code></p>
                      <p>Got: <code className="text-red-400">{r.got}</code></p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Button onClick={handleRetry} className="w-full rounded-full bg-accent text-accent-foreground hover:opacity-90 font-pixel gap-2">
              <PixelLightning size={14} white /> Try Again
            </Button>
            <Button onClick={() => navigate("/challenges")} variant="outline" className="w-full rounded-full text-sm">
              Try a Different Challenge
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-[1400px] mx-auto relative">
      {showConfetti && <PixelConfetti />}

      {/* RED FLASH OVERLAY on violation */}
      <AnimatePresence>
        {antiCheat.flashRed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.15 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[100] bg-red-600 pointer-events-none"
          />
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${DIFFICULTY_COLORS[challenge.difficulty]}`}>
              {challenge.difficulty.toUpperCase()}
            </span>
            <span className="text-xs text-muted-foreground">{challenge.skill}</span>
          </div>
          <h1 className="font-pixel text-lg md:text-xl font-bold text-foreground">{challenge.title}</h1>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {/* Always-visible violation badges */}
          <ViolationBadge label="Pastes" count={antiCheat.pasteCount} color="red" />
          <ViolationBadge label="Tab switches" count={antiCheat.focusLostCount} color={antiCheat.focusLostCount >= 3 ? "red" : "yellow"} />
          {!submitted && (
            <Button
              onClick={handleSubmit}
              disabled={submit.isPending}
              className="rounded-full bg-accent text-accent-foreground hover:opacity-90 font-pixel gap-2"
            >
              {submit.isPending ? "Submitting..." : <><PixelCheck size={14} white /> Submit</>}
            </Button>
          )}
        </div>
      </div>

      {/* Full-width paste warning banner */}
      <AnimatePresence>
        {antiCheat.pasteWarning && (
          <motion.div
            initial={{ opacity: 0, y: -20, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -20, height: 0 }}
            className="mb-3 px-5 py-3 rounded-xl bg-red-600 text-white text-sm font-bold flex items-center gap-3 shadow-lg"
          >
            <span className="text-lg">🚫</span>
            <div>
              <p>Paste detected! This challenge tests YOUR coding skills.</p>
              <p className="text-xs font-normal text-red-100 mt-0.5">
                Paste #{antiCheat.pasteCount} recorded. Clients see this on your profile.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full-width focus warning banner */}
      <AnimatePresence>
        {antiCheat.focusWarning && antiCheat.focusLostCount > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -20, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -20, height: 0 }}
            className={`mb-3 px-5 py-3 rounded-xl text-sm font-bold flex items-center gap-3 shadow-lg ${
              antiCheat.focusLostCount >= 3
                ? "bg-red-600 text-white"
                : "bg-yellow-500 text-black"
            }`}
          >
            <span className="text-lg">👁️</span>
            <div>
              <p>You left this tab! ({antiCheat.focusLostCount} time{antiCheat.focusLostCount > 1 ? "s" : ""})</p>
              <p className={`text-xs font-normal mt-0.5 ${antiCheat.focusLostCount >= 3 ? "text-red-100" : "text-yellow-800"}`}>
                Stay on this page during the challenge. All tab switches are recorded.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Timer */}
      {!submitted && (
        <div className="mb-4">
          <Timer seconds={challenge.time_limit_seconds} onExpire={handleSubmit} />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1.2fr] gap-4">
        {/* Left: Description + Results */}
        <div className="space-y-4">
          <div className="editorial-card p-5">
            <h3 className="font-pixel text-sm font-bold text-foreground mb-2">Description</h3>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{challenge.description}</p>
          </div>

          {/* Results now show as full-screen takeover */}
        </div>

        {/* Middle: Rules sidebar, always visible */}
        <div className="hidden lg:block w-[200px]">
          <RulesPanel pasteCount={antiCheat.pasteCount} focusLostCount={antiCheat.focusLostCount} />
        </div>

        {/* Right: Code Editor */}
        <div className="editorial-card overflow-hidden" style={{ minHeight: 400 }}>
          <div ref={containerRef} className="h-full min-h-[400px]" />
        </div>
      </div>

      {/* Mobile: Rules collapsed at bottom */}
      <div className="lg:hidden mt-4">
        <RulesPanel pasteCount={antiCheat.pasteCount} focusLostCount={antiCheat.focusLostCount} />
      </div>
    </div>
  );
}
