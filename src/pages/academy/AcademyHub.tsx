import { Link } from "@/lib/router-compat";
import { ArrowRight, Code2, Sparkles, CheckCircle2 } from "lucide-react";
import { TRACKS, TOTAL_LESSONS } from "@/lib/academy/curriculum";
import { BUILDER_TRACKS, BUILDER_TOTAL_LESSONS } from "@/lib/academy/builderCurriculum";
import { useAcademyStatus } from "@/hooks/useAcademy";
import { useBuilderAcademy } from "@/hooks/useBuilderAcademy";

export default function AcademyHub() {
  const dev = useAcademyStatus();
  const builder = useBuilderAcademy();

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <header className="mb-10 text-center">
        <h1 className="font-pixel text-3xl font-bold text-foreground sm:text-4xl">
          Which academy do you want?
        </h1>
        <p className="mx-auto mt-3 max-w-xl font-sans text-[15px] leading-7 text-muted-foreground">
          Pick the path that matches what you are here to do. You can switch between them any time.
        </p>
      </header>

      <div className="grid gap-5 md:grid-cols-2">
        <Link
          to="/academy/build"
          className="group relative flex flex-col rounded-xl border-2 border-accent/40 bg-accent/5 p-6 transition-all hover:border-accent hover:bg-accent/[0.08]"
        >
          <div className="flex items-center gap-2 font-pixel text-xs font-bold uppercase tracking-[0.16em] text-accent">
            <Sparkles className="h-4 w-4" />
            Builder Academy
          </div>
          <h2 className="mt-3 font-pixel text-xl font-bold text-foreground">
            I want to build with AI
          </h2>
          <p className="mt-2 flex-1 font-sans text-sm leading-6 text-muted-foreground">
            Learn how to prompt, fix things when they break, and summon a human when you need one. No
            code needed. {BUILDER_TRACKS.length} short tracks, {BUILDER_TOTAL_LESSONS} lessons.
          </p>

          <div className="mt-5 rounded-lg border border-border bg-background/60 p-4">
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-accent/15">
                <span className="font-pixel text-[11px] font-bold text-accent">+</span>
              </div>
              <span className="font-sans text-sm text-foreground">
                Finish to bank{" "}
                <span className="font-medium text-accent">free credits</span>
              </span>
            </div>
            <p className="mt-1 font-sans text-xs text-muted-foreground">
              Credits unlock when your early access is approved.
            </p>
          </div>

          <div className="mt-5 flex items-center justify-between font-sans text-sm">
            <span className="text-muted-foreground">
              {builder.completedCount} / {BUILDER_TOTAL_LESSONS} lessons done
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent/10 transition-colors group-hover:bg-accent/20">
              <ArrowRight className="h-4 w-4 text-accent" />
            </div>
          </div>
        </Link>

        <Link
          to="/academy/dev"
          className="group relative flex flex-col rounded-xl border-2 border-border bg-card p-6 transition-all hover:border-accent/50 hover:bg-card/80"
        >
          <div className="flex items-center gap-2 font-pixel text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
            <Code2 className="h-4 w-4" />
            Developer Academy
          </div>
          <h2 className="mt-3 font-pixel text-xl font-bold text-foreground">
            I want paid developer work
          </h2>
          <p className="mt-2 flex-1 font-sans text-sm leading-6 text-muted-foreground">
            Learn how sessions run, how to hand work back cleanly, and how the trust layer works.{" "}
            {TRACKS.length} tracks, {TOTAL_LESSONS} lessons.
          </p>

          <div className="mt-5 rounded-lg border border-border bg-background/60 p-4">
            <div className="flex items-center gap-2">
              {dev.completedTrackCount === TRACKS.length ? (
                <>
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/15">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  </div>
                  <span className="font-sans text-sm text-foreground">All tracks complete</span>
                </>
              ) : (
                <>
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-muted">
                    <span className="font-pixel text-[11px] font-bold text-muted-foreground">$</span>
                  </div>
                  <span className="font-sans text-sm text-foreground">
                    Training raises your rank and take-home pay
                  </span>
                </>
              )}
            </div>
            <p className="mt-1 font-sans text-xs text-muted-foreground">
              Complete tracks to unlock higher matching priority.
            </p>
          </div>

          <div className="mt-5 flex items-center justify-between font-sans text-sm">
            <span className="text-muted-foreground">
              {dev.completedTrackCount} / {TRACKS.length} tracks done
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent/10 transition-colors group-hover:bg-accent/20">
              <ArrowRight className="h-4 w-4 text-accent" />
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}
