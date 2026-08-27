import { useEffect, useMemo } from "react";
import { Link, useParams, useNavigate } from "@/lib/router-compat";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { getTrack } from "@/lib/academy/curriculum";
import { useAcademyStatus, useMarkLessonRead } from "@/hooks/useAcademy";
import LessonBlocks from "@/components/academy/LessonBlocks";
import ReaderSurface from "@/components/reader/ReaderSurface";

export default function AcademyLesson() {
  const { trackId, lessonId } = useParams();
  const navigate = useNavigate();
  const track = getTrack(trackId || "");
  const status = useAcademyStatus();
  const markRead = useMarkLessonRead();

  const index = useMemo(
    () => (track ? track.lessons.findIndex((l) => l.id === lessonId) : -1),
    [track, lessonId],
  );
  const lesson = track && index >= 0 ? track.lessons[index] : undefined;
  const next = track && index >= 0 ? track.lessons[index + 1] : undefined;
  const alreadyRead = lesson ? status.readLessons.has(lesson.id) : false;

  useEffect(() => {
    const outlet = document.getElementById("dashboard-outlet");
    if (outlet) {
      outlet.scrollTo({ top: 0 });
      return;
    }
    window.scrollTo({ top: 0 });
  }, [lessonId]);

  if (!track || !lesson) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="font-sans text-muted-foreground">That lesson does not exist.</p>
        <Link to="/academy" className="mt-4 inline-block font-pixel text-sm text-accent">
          Back to the Academy
        </Link>
      </div>
    );
  }

  const complete = async () => {
    if (!alreadyRead) await markRead.mutateAsync({ trackId: track.id, lessonId: lesson.id });
    navigate(next ? `/academy/${track.id}/${next.id}` : `/academy/${track.id}/quiz`);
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

      <ReaderSurface>
        <p className="reader-exempt font-pixel text-xs font-bold uppercase tracking-[0.16em] text-accent">
          Lesson {index + 1} of {track.lessons.length} · {lesson.minutes} min
        </p>
        <h1 className="mt-3 font-pixel text-2xl font-bold leading-tight text-foreground sm:text-3xl">{lesson.title}</h1>

        <div className="mt-8">
          <LessonBlocks blocks={lesson.blocks} />
        </div>
      </ReaderSurface>


      <div className="mt-12 flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
        {alreadyRead ? (
          <span className="flex items-center gap-2 font-sans text-sm text-emerald-500">
            <CheckCircle2 className="h-4 w-4" />
            Marked as read
          </span>
        ) : (
          <span className="font-sans text-sm text-muted-foreground">Finished reading?</span>
        )}

        <button
          onClick={complete}
          disabled={markRead.isPending}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-5 py-2.5 font-pixel text-sm font-bold text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {next ? "Mark read and continue" : "Mark read and take the quiz"}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
