import { useCallback, useEffect, useState } from "react";
import { BUILDER_TRACKS, BUILDER_TOTAL_LESSONS } from "@/lib/academy/builderCurriculum";

const KEY = "summon_builder_academy_done";

function read(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

/**
 * Lightweight local progress for the Builder Academy. No account state needed,
 * so it works the second someone lands while waiting for early access.
 */
export function useBuilderAcademy() {
  const [done, setDone] = useState<string[]>([]);

  // Read after mount so server rendering stays stable.
  useEffect(() => {
    setDone(read());
  }, []);

  const persist = useCallback((next: string[]) => {
    setDone(next);
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* storage can be blocked, progress is not critical */
    }
  }, []);

  const isDone = useCallback((lessonId: string) => done.includes(lessonId), [done]);

  const toggle = useCallback(
    (lessonId: string) => {
      persist(done.includes(lessonId) ? done.filter((id) => id !== lessonId) : [...done, lessonId]);
    },
    [done, persist]
  );

  const trackProgress = useCallback(
    (trackId: string) => {
      const track = BUILDER_TRACKS.find((t) => t.id === trackId);
      if (!track || track.lessons.length === 0) return 0;
      const n = track.lessons.filter((l) => done.includes(l.id)).length;
      return Math.round((n / track.lessons.length) * 100);
    },
    [done]
  );

  const overallProgress = BUILDER_TOTAL_LESSONS
    ? Math.round((done.length / BUILDER_TOTAL_LESSONS) * 100)
    : 0;

  return { done, isDone, toggle, trackProgress, overallProgress, completedCount: done.length };
}

export default useBuilderAcademy;
