import { Check } from "lucide-react";

interface Phase {
  name: string;
  status: 'done' | 'current' | 'pending';
}

const defaultPhases: Phase[] = [
  { name: "Requirements", status: "pending" },
  { name: "Planning", status: "pending" },
  { name: "Design", status: "pending" },
  { name: "Foundation", status: "pending" },
  { name: "Core Features", status: "pending" },
  { name: "Polish", status: "pending" },
  { name: "Launch", status: "pending" },
];

interface ArchitectProgressProps {
  phases?: Phase[];
}

export default function ArchitectProgress({ phases = defaultPhases }: ArchitectProgressProps) {
  const currentPhase = phases.find(p => p.status === 'current');
  const currentIndex = phases.findIndex(p => p.status === 'current');

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 h-8 shrink-0 border-b border-border bg-card/50">
      <div className="flex items-center gap-1.5">
        {phases.map((phase, i) => (
          <div key={i} className="relative group">
            {/* Connector line */}
            {i > 0 && (
              <div
                className={`absolute right-full top-1/2 w-1.5 h-px ${
                  phase.status === 'done' || phase.status === 'current'
                    ? 'bg-orange-500/50'
                    : 'bg-border'
                }`}
              />
            )}
            {/* Circle */}
            <div
              className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold transition-all cursor-default ${
                phase.status === 'current'
                  ? 'bg-orange-500 text-white shadow-[0_0_8px_rgba(249,115,22,0.4)]'
                  : phase.status === 'done'
                  ? 'bg-orange-500/20 text-orange-500 border border-orange-500/30'
                  : 'bg-secondary text-muted-foreground border border-border'
              }`}
            >
              {phase.status === 'done' ? (
                <Check className="w-2.5 h-2.5" />
              ) : (
                i + 1
              )}
            </div>
            {/* Tooltip */}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-2 py-1 bg-popover text-popover-foreground text-[10px] rounded-[0.25rem] shadow-lg border border-border whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
              Phase {i + 1}: {phase.name}
            </div>
          </div>
        ))}
      </div>
      {currentPhase && (
        <span className="text-[11px] text-orange-500 font-medium truncate">
          Phase {currentIndex + 1}: {currentPhase.name}
        </span>
      )}
    </div>
  );
}
