import { useMemo, useState } from "react";
import { Link, useNavigate } from "@/lib/router-compat";
import { AlertTriangle, ArrowLeft, CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import {
  PRACTICE_APP_NAME,
  PRACTICE_BRIEF,
  PRACTICE_CONTROLS,
  PRACTICE_FILES,
  PRACTICE_FINDINGS,
  PRACTICE_OUT_OF_SCOPE,
  PRACTICE_SCOPE,
  gradePractice,
  type PracticeGrade,
  type PracticeSubmission,
} from "@/lib/academy/practice";
import {
  RESULT_LABELS,
  SEVERITY_LABELS,
  SEVERITY_ORDER,
  findControl,
  type ControlResult,
  type Severity,
} from "@/lib/security/standard";
import { useSubmitPractice } from "@/hooks/useAcademy";

const RESULT_OPTIONS: ControlResult[] = ["pass", "fail", "not_applicable", "needs_owner_input"];

export default function AcademyPractice() {
  const navigate = useNavigate();
  const submitPractice = useSubmitPractice();

  const [results, setResults] = useState<Record<string, ControlResult | undefined>>({});
  const [findings, setFindings] = useState<Record<string, Severity | undefined>>({});
  const [grade, setGrade] = useState<PracticeGrade | null>(null);

  const submission: PracticeSubmission = useMemo(() => ({ results, findings }), [results, findings]);
  const allAnswered = PRACTICE_CONTROLS.every((c) => results[c.controlId]);

  const submit = async () => {
    const g = gradePractice(submission);
    setGrade(g);
    window.scrollTo({ top: 0 });
    await submitPractice.mutateAsync({ submission, grade: g });
  };

  const reset = () => {
    setResults({});
    setFindings({});
    setGrade(null);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <button
        onClick={() => navigate("/academy/sss")}
        className="mb-6 flex items-center gap-2 font-sans text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        SSS v1 Deep Dive
      </button>

      <h1 className="font-pixel text-2xl font-bold text-foreground sm:text-3xl">Practice review</h1>
      <p className="mt-2 font-sans text-[15px] leading-7 text-muted-foreground">
        Run a dry-run review against {PRACTICE_APP_NAME}. Record a result for each control, then raise the findings you
        believe exist at the severity you would assign. You need 80% to pass, and retakes are unlimited.
      </p>

      {grade && (
        <div
          className={`mt-6 rounded-xl border p-5 ${
            grade.passed ? "border-emerald-500/40 bg-emerald-500/5" : "border-destructive/40 bg-destructive/5"
          }`}
        >
          <p className="font-pixel text-lg font-bold text-foreground">
            {grade.score} / {grade.total}, {grade.passed ? "Passed" : "Not passed yet"}
          </p>
          <ul className="mt-4 space-y-3">
            {grade.lines.map((line) => (
              <li key={line.key} className="flex items-start gap-3">
                {line.correct ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                ) : (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                )}
                <div className="font-sans text-sm leading-6">
                  <p className="font-medium text-foreground">{line.label}</p>
                  {!line.correct && (
                    <p className="text-muted-foreground">
                      You recorded <span className="text-foreground/80">{line.yours}</span>; expected{" "}
                      <span className="text-foreground/80">{line.expected}</span>.
                    </p>
                  )}
                  <p className="text-muted-foreground">{line.rationale}</p>
                </div>
              </li>
            ))}
          </ul>
          <button
            onClick={reset}
            className="mt-5 inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 font-pixel text-sm font-bold text-foreground transition-colors hover:bg-muted"
          >
            <RotateCcw className="h-4 w-4" />
            Run it again
          </button>
        </div>
      )}

      <section className="mt-8 rounded-xl border border-border bg-muted/20 p-5">
        <h2 className="font-pixel text-sm font-bold uppercase tracking-[0.14em] text-muted-foreground">The brief</h2>
        <p className="mt-3 font-sans text-[15px] leading-7 text-foreground/85">{PRACTICE_BRIEF}</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="font-sans text-xs font-semibold uppercase tracking-wide text-muted-foreground">In scope</p>
            <ul className="mt-2 space-y-1">
              {PRACTICE_SCOPE.map((s) => (
                <li key={s} className="font-sans text-sm text-foreground/80">
                  {s}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-sans text-xs font-semibold uppercase tracking-wide text-muted-foreground">Out of scope</p>
            <ul className="mt-2 space-y-1">
              {PRACTICE_OUT_OF_SCOPE.map((s) => (
                <li key={s} className="font-sans text-sm text-foreground/80">
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="mt-6 space-y-4">
        <h2 className="font-pixel text-sm font-bold uppercase tracking-[0.14em] text-muted-foreground">The code</h2>
        {PRACTICE_FILES.map((file) => (
          <div key={file.path} className="overflow-hidden rounded-xl border border-border">
            <p className="border-b border-border bg-muted/40 px-4 py-2 font-mono text-xs text-muted-foreground">
              {file.path}
            </p>
            <pre className="overflow-x-auto bg-muted/15 p-4 font-mono text-[12.5px] leading-6 text-foreground/85">
              {file.content}
            </pre>
          </div>
        ))}
      </section>

      <section className="mt-8">
        <h2 className="font-pixel text-sm font-bold uppercase tracking-[0.14em] text-muted-foreground">
          Record control results
        </h2>
        <div className="mt-4 space-y-4">
          {PRACTICE_CONTROLS.map((c) => {
            const control = findControl(c.controlId);
            return (
              <div key={c.controlId} className="rounded-xl border border-border bg-card p-4">
                <p className="font-pixel text-sm font-bold text-foreground">{c.controlId}</p>
                {control && (
                  <>
                    <p className="mt-1 font-sans text-sm font-medium text-foreground/90">{control.title}</p>
                    <p className="mt-1 font-sans text-sm leading-6 text-muted-foreground">{control.meaning}</p>
                  </>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  {RESULT_OPTIONS.map((r) => {
                    const selected = results[c.controlId] === r;
                    return (
                      <button
                        key={r}
                        type="button"
                        disabled={!!grade}
                        onClick={() => setResults((prev) => ({ ...prev, [c.controlId]: r }))}
                        className={`rounded-lg border px-3 py-1.5 font-sans text-xs transition-colors ${
                          selected
                            ? "border-accent bg-accent/10 text-foreground"
                            : "border-border text-muted-foreground hover:border-accent/50"
                        }`}
                      >
                        {RESULT_LABELS[r]}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-pixel text-sm font-bold uppercase tracking-[0.14em] text-muted-foreground">
          Raise findings
        </h2>
        <p className="mt-2 flex items-start gap-2 font-sans text-sm leading-6 text-muted-foreground">
          <AlertTriangle className="mt-1 h-4 w-4 shrink-0 text-accent" />
          Assign a severity to each issue you believe is real. Leaving one unraised counts against you, and so does
          inflating a severity.
        </p>
        <div className="mt-4 space-y-3">
          {PRACTICE_FINDINGS.map((f) => (
            <div key={f.id} className="rounded-xl border border-border bg-card p-4">
              <p className="font-sans text-[15px] font-medium text-foreground">{f.label}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {SEVERITY_ORDER.map((s) => {
                  const selected = findings[f.id] === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      disabled={!!grade}
                      onClick={() => setFindings((prev) => ({ ...prev, [f.id]: prev[f.id] === s ? undefined : s }))}
                      className={`rounded-lg border px-3 py-1.5 font-sans text-xs transition-colors ${
                        selected
                          ? "border-accent bg-accent/10 text-foreground"
                          : "border-border text-muted-foreground hover:border-accent/50"
                      }`}
                    >
                      {SEVERITY_LABELS[s]}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {!grade && (
        <button
          onClick={submit}
          disabled={!allAnswered || submitPractice.isPending}
          className="mt-8 w-full rounded-lg bg-accent px-5 py-3 font-pixel text-sm font-bold text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {allAnswered ? "Submit practice review" : "Record a result for every control"}
        </button>
      )}

      <p className="mt-6 text-center font-sans text-xs text-muted-foreground">
        <Link to="/trust" className="underline underline-offset-4 hover:text-foreground">
          Read the full published SSS v1 control list
        </Link>
      </p>
    </div>
  );
}
