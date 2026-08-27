import { Link, useParams, useNavigate } from "@/lib/router-compat";
import { ArrowLeft, CheckCircle2, Circle, Clock, ShieldCheck, Trophy } from "lucide-react";
import { getTrack, trackMinutes } from "@/lib/academy/curriculum";
import { useAcademyStatus } from "@/hooks/useAcademy";

export default function AcademyTrack() {
  const { trackId } = useParams();
  const navigate = useNavigate();
  const track = getTrack(trackId || "");
  const status = useAcademyStatus();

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

  const quizPassed = status.passedTracks.has(track.id);
  const lessonsDone = track.lessons.every((l) => status.readLessons.has(l.id));
  const complete = status.isTrackComplete(track.id);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <button
        onClick={() => navigate("/academy")}
        className="mb-6 flex items-center gap-2 font-sans text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        All tracks
      </button>

      <h1 className="font-pixel text-2xl font-bold text-foreground sm:text-3xl">{track.title}</h1>
      <p className="mt-2 font-sans text-[15px] leading-7 text-muted-foreground">{track.summary}</p>
      <p className="mt-3 flex items-center gap-2 font-sans text-xs text-muted-foreground">
        <Clock className="h-3.5 w-3.5" />
        {track.lessons.length} lessons · about {trackMinutes(track)} minutes
      </p>

      <ol className="mt-8 space-y-2">
        {track.lessons.map((lesson, i) => {
          const read = status.readLessons.has(lesson.id);
          return (
            <li key={lesson.id}>
              <Link
                to={`/academy/${track.id}/${lesson.id}`}
                className="flex items-start gap-4 rounded-lg border border-border bg-card p-4 transition-colors hover:border-accent/50"
              >
                {read ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
                ) : (
                  <Circle className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground/50" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-sans text-[15px] font-medium text-foreground">
                    {i + 1}. {lesson.title}
                  </p>
                  <p className="mt-1 font-sans text-sm leading-6 text-muted-foreground">{lesson.summary}</p>
                </div>
                <span className="shrink-0 font-sans text-xs text-muted-foreground">{lesson.minutes}m</span>
              </Link>
            </li>
          );
        })}
      </ol>

      <div className="mt-8 space-y-3">
        <Link
          to={`/academy/${track.id}/quiz`}
          className="flex items-center gap-4 rounded-lg border border-accent/40 bg-accent/5 p-4 transition-colors hover:bg-accent/10"
        >
          <Trophy className="h-5 w-5 shrink-0 text-accent" />
          <div className="min-w-0 flex-1">
            <p className="font-pixel text-sm font-bold text-foreground">Track quiz</p>
            <p className="mt-1 font-sans text-sm text-muted-foreground">
              {track.quiz.length} questions · 80% to pass · unlimited retakes
            </p>
          </div>
          <span className="shrink-0 font-sans text-xs font-medium text-accent">
            {quizPassed ? "Passed" : lessonsDone ? "Take it" : "Available now"}
          </span>
        </Link>

        {track.requiresPractice && (
          <Link
            to="/academy/sss/practice"
            className="flex items-center gap-4 rounded-lg border border-accent/40 bg-accent/5 p-4 transition-colors hover:bg-accent/10"
          >
            <ShieldCheck className="h-5 w-5 shrink-0 text-accent" />
            <div className="min-w-0 flex-1">
              <p className="font-pixel text-sm font-bold text-foreground">Practice review</p>
              <p className="mt-1 font-sans text-sm text-muted-foreground">
                Run a graded dry-run review against a fixture app.
              </p>
            </div>
            <span className="shrink-0 font-sans text-xs font-medium text-accent">
              {status.practicePassed ? "Passed" : "Start"}
            </span>
          </Link>
        )}
      </div>

      {complete && (
        <p className="mt-6 rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-4 font-sans text-sm text-emerald-600 dark:text-emerald-400">
          Track complete. You are ranked higher in matching for the job types it covers, and the training multiplier is
          active on those sessions.
        </p>
      )}
    </div>
  );
}
