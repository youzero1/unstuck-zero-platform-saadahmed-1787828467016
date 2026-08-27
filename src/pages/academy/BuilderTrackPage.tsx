import { useState } from "react";
import { Link, useParams } from "@/lib/router-compat";
import { ArrowLeft, ArrowRight, Award, Check, ChevronDown, Clock, GraduationCap, PartyPopper, Rocket } from "lucide-react";
import { getBuilderTrack, builderTrackMinutes, BUILDER_TRACKS, BUILDER_TOTAL_LESSONS } from "@/lib/academy/builderCurriculum";
import { useBuilderAcademy } from "@/hooks/useBuilderAcademy";
import { useAccess } from "@/hooks/useAccess";
import LessonBlocks from "@/components/academy/LessonBlocks";
import { Button } from "@/components/ui/button";


export default function BuilderTrackPage() {
  const params = useParams() as { trackId?: string };
  const track = getBuilderTrack(params.trackId);
  const progress = useBuilderAcademy();
  const { pending } = useAccess();
  const [openId, setOpenId] = useState<string | null>(null);

  if (!track) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-pixel text-2xl text-foreground">That track does not exist</h1>
        <Button asChild className="mt-6 rounded-full">
          <Link to="/academy/build">Back to Builder Academy</Link>
        </Button>
      </div>
    );
  }

  const index = BUILDER_TRACKS.findIndex((t) => t.id === track.id);
  const next = BUILDER_TRACKS[index + 1];
  const pct = progress.trackProgress(track.id);
  const trackComplete = pct === 100;
  const allDone = progress.completedCount >= BUILDER_TOTAL_LESSONS;

  const handleMark = (lessonId: string) => {
    const wasDone = progress.isDone(lessonId);
    progress.toggle(lessonId);
    if (!wasDone) {
      const nextInTrack = track.lessons.find((l) => l.id !== lessonId && !progress.isDone(l.id));
      if (nextInTrack) {
        setOpenId(nextInTrack.id);
      } else {
        setOpenId(null);
      }
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <Link
        to="/academy/build"
        className="inline-flex items-center gap-2 font-sans text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Builder Academy
      </Link>

      <header className="mt-5">
        <h1 className="font-pixel text-2xl font-bold text-foreground sm:text-3xl">{track.title}</h1>
        <p className="mt-2 font-sans text-[15px] leading-7 text-muted-foreground">{track.summary}</p>
        <p className="mt-3 flex items-center gap-1.5 font-sans text-xs text-muted-foreground">
          <Clock className="h-3.5 w-3.5" />
          {builderTrackMinutes(track)} min, {track.lessons.length} lessons
        </p>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-accent transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </header>

      {allDone && (
        <div className="mb-8 mt-7 overflow-hidden rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-500/15">
              <PartyPopper className="h-6 w-6 text-emerald-500" />
            </div>
            <div className="flex-1">
              <p className="font-pixel text-lg font-bold text-foreground">You finished the whole Builder Academy</p>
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

      {!allDone && trackComplete && (
        <div className="mb-8 mt-7 overflow-hidden rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500/15">
              <Rocket className="h-5 w-5 text-emerald-500" />
            </div>
            <div className="flex-1">
              <p className="font-pixel text-base font-bold text-foreground">You finished &quot;{track.title}&quot;</p>
              <p className="mt-1 font-sans text-[15px] leading-7 text-muted-foreground">
                {next
                  ? "Great work. Move on to the next track to keep going."
                  : `Great work. You have ${BUILDER_TOTAL_LESSONS - progress.completedCount} lesson${
                      BUILDER_TOTAL_LESSONS - progress.completedCount === 1 ? "" : "s"
                    } left in other tracks. Finish them to unlock your certificate and free credits.`}
              </p>
              <Button asChild className="mt-4 rounded-full">
                {next ? (
                  <Link to={`/academy/build/${next.id}`}>
                    Next: {next.title}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                ) : (
                  <Link to="/academy/build">
                    Pick your next track
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                )}
              </Button>

            </div>
          </div>
        </div>
      )}

      <div className="mt-7 space-y-3">
        {track.lessons.map((lesson, i) => {
          const open = openId === lesson.id;
          const done = progress.isDone(lesson.id);
          const nextLessonInTrack = track.lessons[i + 1] ?? null;
          const nextLesson = nextLessonInTrack ?? next?.lessons[0] ?? null;
          const nextLessonTrack = nextLessonInTrack ? track : next ?? null;
          return (
            <div key={lesson.id} className="overflow-hidden rounded-xl border border-border bg-card">
              <button
                type="button"
                onClick={() => setOpenId(open ? null : lesson.id)}
                className="flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-secondary/40"
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border font-pixel text-[11px] ${
                    done
                      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-500"
                      : "border-border bg-background text-muted-foreground"
                  }`}
                >
                  {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
                </span>
                <span className="flex-1">
                  <span className="block font-pixel text-sm font-bold text-foreground">{lesson.title}</span>
                  <span className="mt-0.5 block font-sans text-xs text-muted-foreground">
                    {lesson.summary} · {lesson.minutes} min
                  </span>
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
                />
              </button>

              {open && (
                <div className="border-t border-border p-5">
                  <LessonBlocks blocks={lesson.blocks} />
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <Button
                      variant={done ? "outline" : "default"}
                      className="rounded-full"
                      onClick={() => handleMark(lesson.id)}
                    >
                      {done ? "Mark as not done" : "Got it, mark as done"}
                    </Button>
                    {done && !allDone && nextLesson && nextLessonTrack && (
                      <Button asChild variant="secondary" className="rounded-full">
                        <Link to={`/academy/build/${nextLessonTrack.id}`}>
                          {nextLessonInTrack ? "Next lesson" : "Next track"}
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    )}
                    {done && allDone && (
                      <Button asChild variant="secondary" className="rounded-full">
                        <Link to="/academy/build/certificate">
                          <Award className="mr-2 h-4 w-4" />
                          Get your certificate
                        </Link>
                      </Button>
                    )}

                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!trackComplete && next && (
        <Link
          to={`/academy/build/${next.id}`}
          className="mt-8 flex items-center justify-between rounded-xl border border-border bg-muted/20 p-5 transition-colors hover:border-accent/50"
        >
          <span>
            <span className="block font-sans text-xs uppercase tracking-[0.14em] text-muted-foreground">Up next</span>
            <span className="mt-1 block font-pixel text-sm font-bold text-foreground">{next.title}</span>
          </span>
          <ArrowRight className="h-4 w-4 text-accent" />
        </Link>
      )}
    </div>
  );
}
