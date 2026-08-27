import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabaseClient';
import { useAuth } from '@/contexts/AuthContext';
import { TIER_REQUIREMENTS, type DevTier } from '@/lib/pricing';

export interface TierProgress {
  currentTier: DevTier;
  tierLocked: boolean;
  challengesPassed: number;
  completedJobs: number;
  avgRating: number;
  nextTier: DevTier | null;
  nextRequirements: { challengesPassed: number; completedJobs: number; minAvgRating: number } | null;
  progress: { challenges: number; jobs: number; rating: number }; // 0-100 percentages
}

export function useTierProgress() {
  const { user, profile } = useAuth();

  return useQuery({
    queryKey: ['tier-progress', user?.id],
    queryFn: async (): Promise<TierProgress> => {
      if (!user) throw new Error('Not authenticated');

      // Get profile data
      const { data: prof } = await supabase
        .from('profiles')
        .select('tier, tier_locked, total_completed_jobs, avg_rating')
        .eq('id', user.id)
        .single();

      // Count passed challenges
      const { count: challengesPassed } = await supabase
        .from('challenge_attempts')
        .select('id', { count: 'exact', head: true })
        .eq('developer_id', user.id)
        .eq('passed', true);

      const currentTier = (prof?.tier || 'verified') as DevTier;
      const tierLocked = prof?.tier_locked || false;
      const completedJobs = prof?.total_completed_jobs || 0;
      const avgRating = Number(prof?.avg_rating || 0);
      const passed = challengesPassed || 0;

      let nextTier: DevTier | null = null;
      let nextRequirements = null;
      let progress = { challenges: 100, jobs: 100, rating: 100 };

      if (currentTier === 'verified') {
        nextTier = 'expert';
        nextRequirements = TIER_REQUIREMENTS.expert;
      } else if (currentTier === 'expert') {
        nextTier = 'elite';
        nextRequirements = TIER_REQUIREMENTS.elite;
      }

      if (nextRequirements) {
        progress = {
          challenges: Math.min(100, (passed / nextRequirements.challengesPassed) * 100),
          jobs: Math.min(100, (completedJobs / nextRequirements.completedJobs) * 100),
          rating: avgRating >= nextRequirements.minAvgRating ? 100 : completedJobs === 0 ? 0 : Math.min(100, (avgRating / nextRequirements.minAvgRating) * 100),
        };
      }

      return {
        currentTier,
        tierLocked,
        challengesPassed: passed,
        completedJobs,
        avgRating,
        nextTier,
        nextRequirements,
        progress,
      };
    },
    enabled: !!user,
  });
}
