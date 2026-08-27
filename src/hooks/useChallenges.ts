import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { runChallenge } from "@/lib/runChallenge.functions";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/contexts/AuthContext";

export interface Challenge {
  id: string;
  skill: string;
  difficulty: "basic" | "advanced" | "elite";
  title: string;
  description: string;
  starter_code: string;
  test_cases: { input: string; expected: string }[];
  time_limit_seconds: number;
  created_at: string;
}

export interface ChallengeAttempt {
  id: string;
  developer_id: string;
  challenge_id: string;
  submitted_code: string;
  passed: boolean;
  score: number;
  time_taken_seconds: number | null;
  created_at: string;
}

export interface DevBadge {
  id: string;
  developer_id: string;
  skill: string;
  tier: "verified" | "expert" | "elite";
  earned_at: string;
  challenge_id: string | null;
}

export function useChallenges(skill?: string) {
  return useQuery({
    queryKey: ["challenges", skill],
    queryFn: async () => {
      let q = supabase.from("challenges").select("*").order("skill").order("difficulty");
      if (skill) q = q.eq("skill", skill);
      const { data, error } = await q;
      if (error) throw error;
      return data as Challenge[];
    },
  });
}

export function useChallenge(id: string) {
  return useQuery({
    queryKey: ["challenge", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("challenges").select("*").eq("id", id).single();
      if (error) throw error;
      return data as Challenge;
    },
    enabled: !!id,
  });
}

export function useMyAttempts() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["my-attempts", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("challenge_attempts")
        .select("*")
        .eq("developer_id", user!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as ChallengeAttempt[];
    },
    enabled: !!user,
  });
}

export function useMyBadges() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["my-badges", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("dev_badges")
        .select("*")
        .eq("developer_id", user!.id)
        .order("earned_at", { ascending: false });
      if (error) throw error;
      return data as DevBadge[];
    },
    enabled: !!user,
  });
}

export function useDevBadges(devId?: string) {
  return useQuery({
    queryKey: ["dev-badges", devId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("dev_badges")
        .select("*")
        .eq("developer_id", devId!)
        .order("earned_at", { ascending: false });
      if (error) throw error;
      return data as DevBadge[];
    },
    enabled: !!devId,
  });
}

interface SubmitResult {
  passed: boolean;
  score: number;
  results: { test: string; passed: boolean; expected: string; got: string }[];
  badge?: DevBadge;
}

export function useSubmitChallenge() {
  const { user } = useAuth();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({
      challengeId,
      code,
      timeTaken,
      pasteCount,
      focusLostCount,
      keystrokeMetadata,
    }: {
      challengeId: string;
      code: string;
      timeTaken: number;
      pasteCount?: number;
      focusLostCount?: number;
      keystrokeMetadata?: { totalKeystrokes: number; backspaces: number; avgCharsPerSecond: number };
    }): Promise<SubmitResult> => {
      const data = await runChallenge({
        data: {
          challenge_id: challengeId,
          developer_id: user!.id,
          submitted_code: code,
          time_taken_seconds: timeTaken,
          paste_count: pasteCount ?? 0,
          focus_lost_count: focusLostCount ?? 0,
          keystroke_metadata: keystrokeMetadata ?? null,
        },
      });
      return data as SubmitResult;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["my-attempts"] });
      qc.invalidateQueries({ queryKey: ["my-badges"] });
      qc.invalidateQueries({ queryKey: ["dev-badges"] });
    },
  });
}
