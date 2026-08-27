import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { PixelLightning } from "@/components/PixelIcons";

const SIDE_KEY = "summon_fab_side";
const IDLE_MS = 4000;
const ATTENTION_MS = 6000;

type Side = "left" | "right";

/**
 * Floating "Summon a Dev" pill used only on small screens, where the preview
 * toolbar button is off screen. It collapses to a small icon while idle so it
 * stops covering the app being previewed, and expands again on interaction or
 * when the preview throws an error.
 */
export function SummonFab({ onSummon }: { onSummon: () => void }) {
  const [side, setSide] = useState<Side>("right");
  const [expanded, setExpanded] = useState(true);
  const [attention, setAttention] = useState(false);
  const idleTimer = useRef<number | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem(SIDE_KEY);
    if (stored === "left" || stored === "right") setSide(stored);
  }, []);

  const scheduleCollapse = useCallback((delay: number) => {
    if (idleTimer.current) window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => {
      setExpanded(false);
      setAttention(false);
    }, delay);
  }, []);

  useEffect(() => {
    scheduleCollapse(IDLE_MS);
    return () => {
      if (idleTimer.current) window.clearTimeout(idleTimer.current);
    };
  }, [scheduleCollapse]);

  // Speak up at the moment people actually get stuck.
  useEffect(() => {
    const onTrouble = () => {
      setExpanded(true);
      setAttention(true);
      scheduleCollapse(ATTENTION_MS);
    };
    window.addEventListener("summon:preview-error", onTrouble);
    return () => window.removeEventListener("summon:preview-error", onTrouble);
  }, [scheduleCollapse]);

  const wake = () => {
    setExpanded(true);
    scheduleCollapse(IDLE_MS);
  };

  const flipSide = () => {
    const next: Side = side === "right" ? "left" : "right";
    setSide(next);
    localStorage.setItem(SIDE_KEY, next);
    wake();
  };

  return (
    <div
      className={`md:hidden fixed bottom-24 z-40 flex items-center gap-1.5 ${
        side === "right" ? "right-3 flex-row-reverse" : "left-3"
      }`}
      onPointerEnter={wake}
    >
      <button
        type="button"
        onClick={flipSide}
        aria-label="Move Summon button to the other side"
        className="flex h-7 w-7 items-center justify-center rounded-full border border-border bg-card/90 text-muted-foreground backdrop-blur"
      >
        <ArrowLeftRight className="h-3 w-3" />
      </button>

      <button
        type="button"
        onClick={onSummon}
        onFocus={wake}
        aria-label="Summon a developer"
        className={`flex items-center gap-2 rounded-full bg-accent text-accent-foreground shadow-lg shadow-accent/25 transition-all duration-200 hover:opacity-90 ${
          expanded ? "px-4 py-3 text-sm font-medium" : "h-11 w-11 justify-center p-0"
        } ${attention ? "ring-2 ring-accent/50 animate-pulse" : ""}`}
      >
        <PixelLightning size={12} white />
        {expanded && (
          <span className="whitespace-nowrap">
            {attention ? "Stuck? Summon a dev" : "Summon a Dev"}
          </span>
        )}
      </button>
    </div>
  );
}

export default SummonFab;
