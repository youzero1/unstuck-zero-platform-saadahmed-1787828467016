import { useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "@/lib/router-compat";
import { ArrowLeft, CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { getTrack, PASS_THRESHOLD } from "@/lib/academy/curriculum";
import { useAcademyStatus, useSubmitQuiz } from "@/hooks/useAcademy";

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

export default function AcademyQuiz() {
  const { trackId } = useParams();
  const navigate = useNavigate();
  const track = getTrack(trackId || "");
  const status = useAcademyStatus();
  const submit = useSubmitQuiz();

  const [seed, setSeed] = useState(0);
  const questions = useMemo(() => (track ? shuffle(track.quiz) : []), [track, seed]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const resultRef = useRef<HTMLDivElement | null>(null);

  const scrollToResult = () => {
    requestAnimationFrame(() => {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  if (!track) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="font-sans text-muted-foreground">That track does not exist.</p>
        <Link to="/academy" className="mt-4 inline-block font-pixel text-sm text-accent">
          Back to the Academy
        </Link>
      </div>
    );
  }

  const total = questions.length;
  const score = questions.filter((q) => answers[q.id] === q.answer).length;
  const passed = total > 0 && score / total >= PASS_THRESHOLD;
  const allAnswered = questions.every((q) => typeof answers[q.id] === "number");

  const onSubmit = async () => {
    setSubmitted(true);
    scrollToResult();
    await submit.mutateAsync({ trackId: track.id, score, total, answers });
  };

  const retake = () => {
    setAnswers({});
    setSubmitted(false);
    setSeed((s) => s + 1);
    scrollToResult();
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <button
        onClick={() => navigate(`/academy/${track.id}`)}
        className="mb-6 flex items-center gap-2 font-sans text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        {track.title}
      </button>

      <h1 className="font-pixel text-2xl font-bold text-foreground sm:text-3xl">Track quiz</h1>
      <p className="mt-2 font-sans text-[15px] text-muted-foreground">
        {total} questions. You need {Math.round(PASS_THRESHOLD * 100)}% to pass. Retakes are unlimited and the order
        changes each time.
      </p>

      <div ref={resultRef} className="scroll-mt-4" />

      {submitted && (
        <div
          className={`mt-6 rounded-xl border p-5 ${
            passed ? "border-emerald-500/40 bg-emerald-500/5" : "border-destructive/40 bg-destructive/5"
          }`}
        >
          <p className="font-pixel text-lg font-bold text-foreground">
            {score} / {total}, {passed ? "Passed" : "Not passed yet"}
          </p>
          <p className="mt-2 font-sans text-sm leading-6 text-muted-foreground">
            {passed
              ? track.requiresPractice && !status.practicePassed
                ? "Quiz cleared. Finish the practice review to complete this track."
                : "Track quiz cleared. Read every lesson to complete the track and activate the multiplier."
              : "Review the explanations below and take it again, retakes do not count against you."}
          </p>
          {passed && (
            <button
              onClick={() => navigate(`/academy/${track.id}`)}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 font-pixel text-sm font-bold text-accent-foreground transition-opacity hover:opacity-90"
            >
              Back to {track.title}
            </button>
          )}
          {!passed && (
            <button
              onClick={retake}
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 font-pixel text-sm font-bold text-foreground transition-colors hover:bg-muted"
            >
              <RotateCcw className="h-4 w-4" />
              Retake
            </button>
          )}
        </div>
      )}

      <div className="mt-8 space-y-6">
        {questions.map((q, i) => {
          const chosen = answers[q.id];
          const correct = chosen === q.answer;
          return (
            <div key={q.id} className="rounded-xl border border-border bg-card p-5">
              <p className="font-sans text-[15px] font-medium leading-7 text-foreground">
                {i + 1}. {q.prompt}
              </p>
              <div className="mt-4 space-y-2">
                {q.options.map((option, oi) => {
                  const selected = chosen === oi;
                  let cls = "border-border hover:border-accent/50";
                  if (submitted) {
                    if (oi === q.answer) cls = "border-emerald-500/60 bg-emerald-500/5";
                    else if (selected) cls = "border-destructive/60 bg-destructive/5";
                    else cls = "border-border opacity-60";
                  } else if (selected) {
                    cls = "border-accent bg-accent/5";
                  }
                  return (
                    <button
                      key={oi}
                      type="button"
                      disabled={submitted}
                      onClick={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                      className={`flex w-full items-start gap-3 rounded-lg border p-3 text-left font-sans text-sm leading-6 text-foreground/85 transition-colors ${cls}`}
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-[10px] font-bold text-muted-foreground">
                        {String.fromCharCode(65 + oi)}
                      </span>
                      <span>{option}</span>
                    </button>
                  );
                })}
              </div>
              {submitted && (
                <p
                  className={`mt-3 flex items-start gap-2 font-sans text-sm leading-6 ${
                    correct ? "text-emerald-500" : "text-muted-foreground"
                  }`}
                >
                  {correct ? (
                    <CheckCircle2 className="mt-1 h-4 w-4 shrink-0" />
                  ) : (
                    <XCircle className="mt-1 h-4 w-4 shrink-0 text-destructive" />
                  )}
                  {q.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {!submitted && (
        <button
          onClick={onSubmit}
          disabled={!allAnswered || submit.isPending}
          className="mt-8 w-full rounded-lg bg-accent px-5 py-3 font-pixel text-sm font-bold text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {allAnswered ? "Submit answers" : `Answer all ${total} questions`}
        </button>
      )}
    </div>
  );
}
