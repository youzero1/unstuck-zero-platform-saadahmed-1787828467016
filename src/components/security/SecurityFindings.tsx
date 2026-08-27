import { useState } from "react";
import { AlertTriangle, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SEVERITY_LABELS, SEVERITY_ORDER, ALL_CONTROLS, type Severity } from "@/lib/security/standard";
import type { SecurityFinding } from "@/hooks/useSecurityReview";

const SEVERITY_CLASS: Record<Severity, string> = {
  critical: "border-destructive/50 bg-destructive/15 text-destructive",
  high: "border-orange-500/50 bg-orange-500/15 text-orange-500",
  medium: "border-yellow-500/50 bg-yellow-500/15 text-yellow-500",
  low: "border-border bg-muted text-muted-foreground",
  informational: "border-border bg-muted text-muted-foreground",
};

interface Props {
  findings: SecurityFinding[];
  canRaise?: boolean;
  canResolve?: boolean;
  onRaise?: (input: {
    severity: Severity;
    title: string;
    controlId: string | null;
    impact: string;
    reproduction: string;
    recommendation: string;
  }) => void;
  onStatusChange?: (findingId: string, status: string) => void;
}

export default function SecurityFindings({ findings, canRaise, canResolve, onRaise, onStatusChange }: Props) {
  const [adding, setAdding] = useState(false);
  const [severity, setSeverity] = useState<Severity>("medium");
  const [title, setTitle] = useState("");
  const [controlId, setControlId] = useState<string>("");
  const [impact, setImpact] = useState("");
  const [reproduction, setReproduction] = useState("");
  const [recommendation, setRecommendation] = useState("");

  const reset = () => {
    setTitle("");
    setImpact("");
    setReproduction("");
    setRecommendation("");
    setControlId("");
    setSeverity("medium");
    setAdding(false);
  };

  return (
    <div className="rounded-lg border border-border bg-card p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-pixel text-xl text-foreground">Findings</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Private to the app owner and the reviewer. Never published on the certificate.
          </p>
        </div>
        {canRaise && (
          <Button size="sm" variant="outline" className="gap-2" onClick={() => setAdding((v) => !v)}>
            <Plus className="h-4 w-4" />
            Raise finding
          </Button>
        )}
      </div>

      {adding && canRaise && (
        <div className="mt-5 space-y-3 rounded-md border border-border bg-background p-4">
          <div className="flex flex-wrap gap-2">
            {SEVERITY_ORDER.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSeverity(s)}
                className={`rounded-md border px-2.5 py-1.5 text-xs font-semibold ${
                  severity === s ? SEVERITY_CLASS[s] : "border-border bg-card text-muted-foreground"
                }`}
              >
                {SEVERITY_LABELS[s]}
              </button>
            ))}
          </div>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Short title" maxLength={160} />
          <select
            value={controlId}
            onChange={(e) => setControlId(e.target.value)}
            className="w-full rounded-md border border-border bg-card px-3 py-2 text-sm text-foreground"
          >
            <option value="">Not tied to a specific control</option>
            {ALL_CONTROLS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.id}, {c.title}
              </option>
            ))}
          </select>
          <Textarea value={impact} onChange={(e) => setImpact(e.target.value)} placeholder="What an attacker can do" className="min-h-[70px]" />
          <Textarea value={reproduction} onChange={(e) => setReproduction(e.target.value)} placeholder="Reproduction steps" className="min-h-[70px]" />
          <Textarea value={recommendation} onChange={(e) => setRecommendation(e.target.value)} placeholder="Recommended fix" className="min-h-[70px]" />
          <div className="flex gap-2">
            <Button
              size="sm"
              disabled={!title.trim()}
              onClick={() => {
                onRaise?.({ severity, title: title.trim(), controlId: controlId || null, impact, reproduction, recommendation });
                reset();
              }}
            >
              Save finding
            </Button>
            <Button size="sm" variant="ghost" onClick={reset}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      {findings.length === 0 ? (
        <p className="mt-5 text-sm text-muted-foreground">No findings recorded yet.</p>
      ) : (
        <div className="mt-5 space-y-3">
          {findings.map((f) => (
            <div key={f.id} className="rounded-md border border-border bg-background p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${SEVERITY_CLASS[f.severity]}`}>
                      {SEVERITY_LABELS[f.severity]}
                    </span>
                    {f.control_id && <span className="font-mono text-xs text-muted-foreground">{f.control_id}</span>}
                    <span className="text-xs uppercase tracking-[0.14em] text-muted-foreground">{f.status}</span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-foreground">{f.title}</p>
                </div>
                {canResolve && f.status !== "resolved" && (
                  <Button size="sm" variant="outline" onClick={() => onStatusChange?.(f.id, "resolved")}>
                    Mark resolved
                  </Button>
                )}
              </div>
              {f.impact && (
                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  <span className="font-semibold text-foreground">Impact. </span>
                  {f.impact}
                </p>
              )}
              {f.reproduction && (
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
                  <span className="font-semibold text-foreground">Reproduction. </span>
                  {f.reproduction}
                </p>
              )}
              {f.recommendation && (
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  <span className="font-semibold text-foreground">Fix. </span>
                  {f.recommendation}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      <p className="mt-5 flex items-start gap-2 text-xs leading-5 text-muted-foreground">
        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        Treat unresolved critical and high findings as live risk until they are fixed and re-checked.
      </p>
    </div>
  );
}
