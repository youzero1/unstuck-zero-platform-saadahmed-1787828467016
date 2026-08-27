import { useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/contexts/AuthContext";
import { TRACKS, getTrack, requiredTracksForJobType, PASS_THRESHOLD } from "@/lib/academy/curriculum";
import type { JobType } from "@/lib/pricing";
import type { PracticeGrade, PracticeSubmission } from "@/lib/academy/practice";

const db = supabase as any;

export interface ProgressRow {
  id: string;
  track_id: string;
  lesson_id: string;
  read_at: string;
}

export interface AttemptRow {
  id: string;
  track_id: string;
  score: number;
  total: number;
  passed: boolean;
  created_at: string;
}

export function useAcademyProgress() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["academy-progress", user?.id],
    queryFn: async (): Promise<ProgressRow[]> => {
      if (!user) return [];
      const { data, error } = await db
        .from("academy_progress")
        .select("*")
        .eq("user_id", user.id);
      if (error) throw error;
      return (data || []) as ProgressRow[];
    },
    enabled: !!user,
  });
}

export function useAcademyAttempts() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["academy-attempts", user?.id],
    queryFn: async (): Promise<AttemptRow[]> => {
      if (!user) return [];
      const { data, error } = await db
        .from("academy_attempts")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data || []) as AttemptRow[];
    },
    enabled: !!user,
  });
}

export function usePracticeReviews() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["academy-practice", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await db
        .from("academy_practice_reviews")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });
}

export function useMarkLessonRead() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ trackId, lessonId }: { trackId: string; lessonId: string }) => {
      if (!user) return;
      const { error } = await db
        .from("academy_progress")
        .upsert(
          { user_id: user.id, track_id: trackId, lesson_id: lessonId, read_at: new Date().toISOString() },
          { onConflict: "user_id,lesson_id" },
        );
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["academy-progress"] });
    },
  });
}

export function useSubmitQuiz() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      trackId,
      score,
      total,
      answers,
    }: {
      trackId: string;
      score: number;
      total: number;
      answers: Record<string, number>;
    }) => {
      if (!user) return;
      const passed = total > 0 && score / total >= PASS_THRESHOLD;
      const { error } = await db
        .from("academy_attempts")
        .insert({ user_id: user.id, track_id: trackId, score, total, passed, answers });
      if (error) throw error;
      if (passed) await syncCompletedTracks(user.id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["academy-attempts"] });
      qc.invalidateQueries({ queryKey: ["profile"] });
    },
  });
}

export function useSubmitPractice() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ submission, grade }: { submission: PracticeSubmission; grade: PracticeGrade }) => {
      if (!user) return;
      const { error } = await db.from("academy_practice_reviews").insert({
        user_id: user.id,
        submission,
        score: grade.score,
        total: grade.total,
        passed: grade.passed,
        feedback: grade.lines,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["academy-practice"] });
    },
  });
}

/** Keep profiles.academy_tracks_completed in sync for fast gating and matching. */
async function syncCompletedTracks(userId: string) {
  const [{ data: progress }, { data: attempts }] = await Promise.all([
    db.from("academy_progress").select("lesson_id").eq("user_id", userId),
    db.from("academy_attempts").select("track_id,passed").eq("user_id", userId).eq("passed", true),
  ]);
  const read = new Set((progress || []).map((r: any) => r.lesson_id));
  const passed = new Set((attempts || []).map((r: any) => r.track_id));
  const completed = TRACKS.filter(
    (t) => passed.has(t.id) && t.lessons.every((l) => read.has(l.id)),
  ).map((t) => t.id);
  await db.from("profiles").update({ academy_tracks_completed: completed }).eq("id", userId);
}

export interface AcademyStatus {
  readLessons: Set<string>;
  passedTracks: Set<string>;
  practicePassed: boolean;
  loading: boolean;
  lessonsRead: (trackId: string) => number;
  trackProgress: (trackId: string) => number;
  isTrackComplete: (trackId: string) => boolean;
  completedTrackCount: number;
  /** Training bonus eligibility for a job type. */
  isTrainedFor: (jobType: JobType) => boolean;
  missingTracksFor: (jobType: JobType) => string[];
  sssCertified: boolean;
  overallProgress: number;
}

export function useAcademyStatus(): AcademyStatus {
  const { data: progress, isLoading: pl } = useAcademyProgress();
  const { data: attempts, isLoading: al } = useAcademyAttempts();
  const { data: practice, isLoading: prl } = usePracticeReviews();

  return useMemo(() => {
    const readLessons = new Set((progress || []).map((r) => r.lesson_id));
    const passedTracks = new Set((attempts || []).filter((a) => a.passed).map((a) => a.track_id));
    const practicePassed = (practice || []).some((p: any) => p.passed);

    const lessonsRead = (trackId: string) => {
      const track = getTrack(trackId);
      if (!track) return 0;
      return track.lessons.filter((l) => readLessons.has(l.id)).length;
    };

    const trackProgress = (trackId: string) => {
      const track = getTrack(trackId);
      if (!track || track.lessons.length === 0) return 0;
      const lessonPart = lessonsRead(trackId) / track.lessons.length;
      const quizPart = passedTracks.has(trackId) ? 1 : 0;
      return Math.round(((lessonPart * 0.7 + quizPart * 0.3) as number) * 100);
    };

    const isTrackComplete = (trackId: string) => {
      const track = getTrack(trackId);
      if (!track) return false;
      const lessonsDone = track.lessons.every((l) => readLessons.has(l.id));
      const quizDone = passedTracks.has(trackId);
      const practiceDone = track.requiresPractice ? practicePassed : true;
      return lessonsDone && quizDone && practiceDone;
    };

    const missingTracksFor = (jobType: JobType) =>
      requiredTracksForJobType(jobType)
        .filter((t) => !isTrackComplete(t.id))
        .map((t) => t.title);

    const isTrainedFor = (jobType: JobType) => missingTracksFor(jobType).length === 0;

    const completedTrackCount = TRACKS.filter((t) => isTrackComplete(t.id)).length;

    return {
      readLessons,
      passedTracks,
      practicePassed,
      loading: pl || al || prl,
      lessonsRead,
      trackProgress,
      isTrackComplete,
      completedTrackCount,
      isTrainedFor,
      missingTracksFor,
      sssCertified: isTrackComplete("sss"),
      overallProgress: Math.round((completedTrackCount / TRACKS.length) * 100),
    };
  }, [progress, attempts, practice, pl, al, prl]);
}
