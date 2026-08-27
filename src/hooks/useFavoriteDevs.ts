import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabaseClient';
import { useAuth } from '@/contexts/AuthContext';

export function useFavoriteDevs() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['favorite-devs', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('favorite_devs')
        .select('*, developer:profiles!favorite_devs_developer_id_fkey(id, full_name, avatar_url, skills, rating, is_online, hourly_rate, total_sessions, specialties)')
        .eq('user_id', user.id)
        .order('sessions_together', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
}

export function useAddFavorite() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ developerId, nickname }: { developerId: string; nickname?: string }) => {
      if (!user) throw new Error('Not authenticated');
      const { data, error } = await supabase
        .from('favorite_devs')
        .upsert({ user_id: user.id, developer_id: developerId, nickname }, { onConflict: 'user_id,developer_id' })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['favorite-devs'] }),
  });
}

export function useRemoveFavorite() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (developerId: string) => {
      if (!user) throw new Error('Not authenticated');
      const { error } = await supabase
        .from('favorite_devs')
        .delete()
        .eq('user_id', user.id)
        .eq('developer_id', developerId);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['favorite-devs'] }),
  });
}

export function useSubmitReview() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { developerId: string; helpRequestId: string; rating: number; reviewText?: string }) => {
      if (!user) throw new Error('Not authenticated');
      const { data, error } = await supabase
        .from('dev_reviews')
        .insert({
          user_id: user.id,
          developer_id: params.developerId,
          help_request_id: params.helpRequestId,
          rating: params.rating,
          review_text: params.reviewText || null,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['favorite-devs'] });
      queryClient.invalidateQueries({ queryKey: ['dev-reviews'] });
    },
  });
}
