import { Link } from "@/lib/router-compat";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Clock, GraduationCap, ShieldCheck, Sparkles } from "lucide-react";
import { BUILDER_TRACKS, BUILDER_TOTAL_LESSONS } from "@/lib/academy/builderCurriculum";
import { TRACKS, trackMinutes, TOTAL_LESSONS } from "@/lib/academy/curriculum";
import { useAcademyStatus } from "@/hooks/useAcademy";
import { BONUSES, formatPercent } from "@/lib/economics";
import unstuckLabsLogo from "@/assets/unstuck-labs-pixel.png.asset.json";

export default function Academy() {
  const status = useAcademyStatus();
  const trainingBonus = BONUSES.find((b) => b.id === "training");

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <Link
        to="/academy"
        className="inline-flex items-center gap-2 font-sans text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        All academies
      </Link>

      <header className="mb-8 mt-5">
        <div className="flex items-center gap-2 font-pixel text-xs font-bold uppercase tracking-[0.18em] text-accent">
          <GraduationCap className="h-4 w-4" />
          Developer Academy
        </div>
        <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="font-pixel text-3xl font-bold text-foreground sm:text-4xl">
              Learn the platform. Earn more per session.
            </h1>
            <p className="mt-3 max-w-2xl font-sans text-[15px] leading-7 text-muted-foreground">
              {TRACKS.length} tracks, {TOTAL_LESSONS} lessons. Training never blocks you from taking a job, it ranks
              you higher in matching and unlocks a {trainingBonus ? formatPercent(trainingBonus.value) : "+4%"} payout
              multiplier on every session in that job type.
            </p>
          </div>
          <div className="shrink-0">
            <img
              src={unstuckLabsLogo.url}
              alt="Unstuck Labs logo"
              style={{ imageRendering: "pixelated" }}
              className="h-14 w-auto object-contain sm:h-16"
              loading="lazy"
            />
          </div>
        </div>
      </header>

      <Link
        to="/academy/build"
        className="group mb-8 flex flex-col gap-3 rounded-xl border border-accent/40 bg-accent/5 p-5 transition-colors hover:border-accent sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <p className="flex items-center gap-2 font-pixel text-xs font-bold uppercase tracking-[0.16em] text-accent">
            <Sparkles className="h-4 w-4" />
            New here? Start with the Builder Academy
          </p>
          <h2 className="mt-2 font-pixel text-lg font-bold text-foreground">
            Learn to vibe code and how to summon a human
          </h2>
          <p className="mt-1 max-w-xl font-sans text-sm text-muted-foreground">
            {BUILDER_TRACKS.length} short tracks, {BUILDER_TOTAL_LESSONS} lessons, plain language, no code
            needed. Open to everyone, including while you wait for early access.
          </p>
        </div>
        <ArrowRight className="h-5 w-5 shrink-0 text-accent transition-transform group-hover:translate-x-0.5" />
      </Link>

      <div className="mb-8 rounded-xl border border-border bg-muted/20 p-5">
        <div className="flex items-center justify-between">
          <p className="font-pixel text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
            Overall progress
          </p>
          <p className="font-pixel text-sm font-bold text-accent">
            {status.completedTrackCount} / {TRACKS.length} tracks
          </p>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-accent transition-all duration-500"
            style={{ width: `${status.overallProgress}%` }}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {TRACKS.map((track) => {
          const complete = status.isTrackComplete(track.id);
          const pct = status.trackProgress(track.id);
          return (
            <Link
              key={track.id}
              to={`/academy/${track.id}`}
              className="group flex flex-col rounded-xl border border-border bg-card p-5 transition-colors hover:border-accent/50"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-pixel text-base font-bold text-foreground">{track.title}</h2>
                  <p className="mt-1 font-sans text-sm text-muted-foreground">{track.subtitle}</p>
                </div>
                {complete ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
                ) : (
                  <ArrowRight className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                )}
              </div>

              <p className="mt-3 flex-1 font-sans text-sm leading-6 text-foreground/70">{track.summary}</p>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 font-sans text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5" />
                  {track.lessons.length} lessons
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  {trackMinutes(track)} min
                </span>
                {track.requiresPractice && (
                  <span className="flex items-center gap-1.5 text-accent">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    practice review
                  </span>
                )}
              </div>

              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${complete ? "bg-emerald-500" : "bg-accent"}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </Link>
          );
        })}
      </div>

      <section className="mt-10 rounded-xl border border-border bg-muted/20 p-6">
        <h2 className="font-pixel text-base font-bold text-foreground">How training changes your pay</h2>
        <p className="mt-2 font-sans text-sm leading-7 text-muted-foreground">
          The client price never changes. Everything you earn above your tier's base share comes out of the platform's
          margin, funded by the things that lower our cost to serve.
        </p>
        <ul className="mt-4 space-y-2.5">
          {BONUSES.map((b) => (
            <li key={b.id} className="flex items-start gap-3">
              <span className="mt-0.5 rounded-[0.25rem] bg-accent/15 px-1.5 py-0.5 font-pixel text-[11px] font-bold text-accent">
                {formatPercent(b.value)}
              </span>
              <span className="font-sans text-sm leading-6 text-foreground/80">
                <span className="font-medium text-foreground">{b.label}</span>, {b.requirement}.{" "}
                <span className="text-muted-foreground">{b.rationale}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
