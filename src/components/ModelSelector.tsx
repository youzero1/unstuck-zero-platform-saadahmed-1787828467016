import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Lock } from "lucide-react";

export type ModelTier = "fast" | "standard" | "premium" | "kimi" | "kimi-k3" | "fable";

const TIERS: { id: ModelTier; label: string; model: string; blurb: string; cost: string; proOnly?: boolean }[] = [
  {
    id: "fast",
    label: "Fast",
    model: "Claude Haiku 4.5",
    blurb: "Quick edits and small components",
    cost: "0.5x credits",
  },
  {
    id: "standard",
    label: "Standard",
    model: "Claude Sonnet 4.6",
    blurb: "Balanced speed and quality, default",
    cost: "1x credits",
  },
  {
    id: "premium",
    label: "Max",
    model: "Claude Opus 4.5",
    blurb: "Anthropic's most advanced model for complex builds",
    cost: "3x credits",
    proOnly: true,
  },
  {
    id: "fable",
    label: "Fable",
    model: "Claude Fable",
    blurb: "Anthropic's newest frontier model, deepest reasoning",
    cost: "3x credits",
    proOnly: true,
  },
  {
    id: "kimi-k3",
    label: "Kimi K3",
    model: "Kimi K3",
    blurb: "Moonshot's newest model, long-context agentic builds",
    cost: "1x credits",
  },
  {
    id: "kimi",
    label: "Kimi",
    model: "Kimi K2 Thinking",
    blurb: "Moonshot's agentic model, strong long-context reasoning",
    cost: "1x credits",
  },
];

interface ModelSelectorProps {
  value: ModelTier;
  onChange: (tier: ModelTier) => void;
  locked?: boolean;
}

export function ModelSelector({ value, onChange, locked }: ModelSelectorProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const active = TIERS.find((t) => t.id === value) ?? TIERS[1];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium transition-all border min-h-[36px] ${
          value === "premium" || value === "fable"
            ? "bg-primary text-primary-foreground border-primary shadow-[0_0_12px_hsl(var(--primary)/0.35)]"
            : "bg-secondary text-muted-foreground border-border hover:text-foreground hover:border-foreground/30"
        }`}
        title={`${active!.model}, ${active!.cost}`}
      >
        {active!.label}
        <span className="hidden sm:inline opacity-70">· {active!.model}</span>
        <ChevronDown className="w-3 h-3" />
      </button>

      {open && (
        <div className="absolute z-50 bottom-full mb-2 left-0 w-72 rounded-xl border border-border bg-popover shadow-xl overflow-hidden">
          {TIERS.map((tier) => {
            const isLocked = !!tier.proOnly && !!locked;
            return (
              <button
                key={tier.id}
                type="button"
                disabled={isLocked}
                onClick={() => {
                  if (isLocked) return;
                  onChange(tier.id);
                  setOpen(false);
                }}
                className={`w-full text-left px-3 py-2.5 flex items-start gap-2 transition-colors ${
                  isLocked ? "opacity-50 cursor-not-allowed" : "hover:bg-secondary"
                }`}
              >
                <div className="w-4 pt-0.5 shrink-0">
                  {value === tier.id && <Check className="w-3.5 h-3.5 text-primary" />}
                  {isLocked && <Lock className="w-3.5 h-3.5 text-muted-foreground" />}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-foreground">
                    {tier.label} <span className="font-normal text-muted-foreground">· {tier.model}</span>
                  </div>
                  <div className="text-[11px] text-muted-foreground leading-snug">{tier.blurb}</div>
                  <div className="text-[10px] text-muted-foreground/70 mt-0.5">
                    {tier.cost}
                    {isLocked ? ", upgrade to unlock" : ""}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default ModelSelector;
