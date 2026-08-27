import { useMemo, useState } from "react";
import { Check, ChevronDown, CircleSlash, HelpCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  RESULT_LABELS,
  SECURITY_DOMAINS,
  type ControlResult,
  type SecurityControl,
} from "@/lib/security/standard";
import type { SecurityControlResult } from "@/hooks/useSecurityReview";

const RESULT_OPTIONS: { value: ControlResult; icon: typeof Check; className: string }[] = [
  { value: "pass", icon: Check, className: "border-accent/50 bg-accent/15 text-accent" },
  { value: "fail", icon: X, className: "border-destructive/50 bg-destructive/15 text-destructive" },
  { value: "not_applicable", icon: CircleSlash, className: "border-border bg-muted text-muted-foreground" },
  { value: "needs_owner_input", icon: HelpCircle, className: "border-yellow-500/50 bg-yellow-500/15 text-yellow-500" },
];

interface Props {
  results: Record<string, SecurityControlResult>;
  readOnly?: boolean;
  onRecord?: (controlId: string, result: ControlResult, note: string) => void;
  busyControlId?: string | null;
}

const ControlRow = ({
  control,
  existing,
  readOnly,
  onRecord,
  busy,
}: {
  control: SecurityControl;
  existing?: SecurityControlResult;
  readOnly?: boolean;
  onRecord?: (controlId: string, result: ControlResult, note: string) => void;
  busy?: boolean;
}) => {
  const [note, setNote] = useState(existing?.note ?? "");
  const [open, setOpen] = useState(false);

  const needsNote = (result: ControlResult) => result === "not_applicable" || result === "needs_owner_input";

  return (
    <div className="border-t border-border py-4 first:border-t-0">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground">
            <span className="mr-2 font-mono text-xs text-muted-foreground">{control.id}</span>
            {control.title}
          </p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{control.meaning}</p>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-accent hover:text-accent/80"
          >
            How to test
            <ChevronDown className={`h-3 w-3 transition-transform ${open ? "rotate-180" : ""}`} />
          </button>
          {open && <p className="mt-2 text-sm leading-6 text-muted-foreground">{control.howToTest}</p>}
        </div>

        <div className="flex flex-wrap gap-2">
          {RESULT_OPTIONS.map(({ value, icon: Icon, className }) => {
            const active = existing?.result === value;
            const disabled = readOnly || busy || (needsNote(value) && !note.trim());
            return (
              <button
                key={value}
                type="button"
                disabled={disabled}
                title={needsNote(value) && !note.trim() ? "Add a reason first" : undefined}
                onClick={() => onRecord?.(control.id, value, note)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition ${
                  active ? className : "border-border bg-background text-muted-foreground hover:text-foreground"
                } ${disabled ? "opacity-40" : ""}`}
              >
                <Icon className="h-3.5 w-3.5" />
                {RESULT_LABELS[value]}
              </button>
            );
          })}
        </div>
      </div>

      {!readOnly && (
        <Textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          onBlur={() => {
            if (existing && note !== (existing.note ?? "")) onRecord?.(control.id, existing.result, note);
          }}
          placeholder="Reviewer note, required for 'not applicable' and 'needs owner input'"
          className="mt-3 min-h-[60px] text-sm"
        />
      )}
      {readOnly && existing?.note && (
        <p className="mt-2 rounded-md border border-border bg-background p-3 text-sm text-muted-foreground">
          {existing.note}
        </p>
      )}
    </div>
  );
};

export default function SecurityChecklist({ results, readOnly, onRecord, busyControlId }: Props) {
  const [openDomain, setOpenDomain] = useState<string | null>(SECURITY_DOMAINS[0]?.id ?? null);

  const domainProgress = useMemo(() => {
    const map: Record<string, { done: number; total: number }> = {};
    for (const domain of SECURITY_DOMAINS) {
      map[domain.id] = {
        done: domain.controls.filter((c) => results[c.id]).length,
        total: domain.controls.length,
      };
    }
    return map;
  }, [results]);

  return (
    <div className="space-y-3">
      {SECURITY_DOMAINS.map((domain) => {
        const open = openDomain === domain.id;
        const progress = domainProgress[domain.id]!;
        return (
          <div key={domain.id} className="rounded-lg border border-border bg-card">
            <button
              type="button"
              onClick={() => setOpenDomain(open ? null : domain.id)}
              className="flex w-full items-center justify-between gap-4 p-5 text-left"
            >
              <div className="min-w-0">
                <p className="font-pixel text-lg text-foreground">{domain.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{domain.summary}</p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <span
                  className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${
                    progress.done === progress.total
                      ? "border-accent/40 bg-accent/10 text-accent"
                      : "border-border bg-background text-muted-foreground"
                  }`}
                >
                  {progress.done}/{progress.total}
                </span>
                <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
              </div>
            </button>
            {open && (
              <div className="px-5 pb-5">
                {domain.controls.map((control) => (
                  <ControlRow
                    key={control.id}
                    control={control}
                    {...(results[control.id] !== undefined ? { existing: results[control.id] } : {})}
                    {...(readOnly !== undefined ? { readOnly } : {})}
                    {...(onRecord !== undefined ? { onRecord } : {})}
                    busy={busyControlId === control.id}
                  />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
