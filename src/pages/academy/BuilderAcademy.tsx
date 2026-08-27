import { Link } from "@/lib/router-compat";
import { ArrowLeft, ArrowRight, Award, BookOpen, CheckCircle2, Clock, Coins, GraduationCap, PartyPopper, Sparkles } from "lucide-react";
import { BUILDER_TRACKS, BUILDER_TOTAL_LESSONS, builderTrackMinutes } from "@/lib/academy/builderCurriculum";
import { useBuilderAcademy } from "@/hooks/useBuilderAcademy";
import { useAccess } from "@/hooks/useAccess";
import { BUILDER_ACADEMY_CREDIT_REWARD } from "@/lib/academy/rewards";
import { Button } from "@/components/ui/button";

export default function BuilderAcademy() {
  const progress = useBuilderAcademy();
  const { pending } = useAccess();
  const totalMinutes = BUILDER_TRACKS.reduce((n, t) => n + builderTrackMinutes(t), 0);
  const allDone = progress.completedCount >= BUILDER_TOTAL_LESSONS;
  const earned = Math.round(
    (progress.completedCount / Math.max(BUILDER_TOTAL_LESSONS, 1)) * BUILDER_ACADEMY_CREDIT_REWARD
  );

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
          <Sparkles className="h-4 w-4" />
          Builder Academy
        </div>
        <h1 className="mt-3 font-pixel text-3xl font-bold text-foreground sm:text-4xl">
          Learn to build with AI, and when to call a human
        </h1>
        <p className="mt-3 max-w-2xl font-sans text-[15px] leading-7 text-muted-foreground">
          For founders, business people and anyone new to this. {BUILDER_TRACKS.length} short tracks,{" "}
          {BUILDER_TOTAL_LESSONS} lessons, about {totalMinutes} minutes total. Plain language, no code
          required. Do one on your coffee break.
        </p>
      </header>

      <div className="mb-6 rounded-xl border border-accent/40 bg-accent/5 p-5">
        <div className="flex items-start gap-3">
          <Coins className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
          <div className="flex-1">
            <p className="font-pixel text-sm font-bold text-foreground">
              {allDone
                ? `Free credits banked`
                : `Finish the academy, bank free credits`}
            </p>
            <p className="mt-1 font-sans text-sm leading-6 text-muted-foreground">
              {allDone
                ? "They are held in your account and unlock the moment your early access opens, so you can build and summon a human right away."
                : "Credits are held for you until your early access opens, then you can spend them on building and summoning a human."}
            </p>
            <p className="mt-2 font-sans text-xs text-muted-foreground">
              Banked so far:{" "}
              <span className="font-medium text-accent">
                {earned} free credits
              </span>
            </p>
          </div>
        </div>
      </div>

      <div className="mb-8 rounded-xl border border-border bg-muted/20 p-5">
        <div className="flex items-center justify-between">
          <p className="font-pixel text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
            Your progress
          </p>
          <p className="font-pixel text-sm font-bold text-accent">
            {progress.completedCount} / {BUILDER_TOTAL_LESSONS} lessons
          </p>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-accent transition-all duration-500"
            style={{ width: `${progress.overallProgress}%` }}
          />
        </div>
      </div>

      {allDone && (
        <div className="mb-8 overflow-hidden rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-500/15">
              <PartyPopper className="h-6 w-6 text-emerald-500" />
            </div>
            <div className="flex-1">
              <p className="font-pixel text-lg font-bold text-foreground">You finished the Builder Academy</p>
              <p className="mt-1 font-sans text-[15px] leading-7 text-muted-foreground">
                Free credits are banked in your account. They unlock the moment your early access is approved.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Button asChild className="rounded-full">
                  <Link to="/academy/build/certificate">
                    <Award className="mr-2 h-4 w-4" />
                    Get your certificate
                  </Link>
                </Button>
                <Button asChild variant="outline" className="rounded-full">
                  <Link to="/academy">
                    <GraduationCap className="mr-2 h-4 w-4" />
                    Try the Developer Academy
                  </Link>
                </Button>
                <Button asChild variant="outline" className="rounded-full">
                  <Link to="/dashboard">
                    {pending ? "Explore your dashboard" : "Go to your Workshop"}
                  </Link>
                </Button>
              </div>

            </div>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {BUILDER_TRACKS.map((track) => {
          const pct = progress.trackProgress(track.id);
          const complete = pct === 100;
          return (
            <Link
              key={track.id}
              to={`/academy/build/${track.id}`}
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
                  {builderTrackMinutes(track)} min
                </span>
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
    </div>
  );
}
