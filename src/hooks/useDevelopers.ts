import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabaseClient';
import { useAuth } from '@/contexts/AuthContext';

export function useDevelopers(onlineOnly?: boolean) {
  return useQuery({
    queryKey: ['developers', onlineOnly],
    queryFn: async () => {
      let query = supabase.from('public_profiles' as any).select('*').eq('role', 'developer');
      if (onlineOnly) query = query.eq('is_online', true);
      const { data, error } = await query.order('rating', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useToggleOnline() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (isOnline: boolean) => {
      if (!user) throw new Error('Not authenticated');
      const { error } = await supabase.from('profiles').update({ is_online: isOnline }).eq('id', user.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['developers'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });
}
