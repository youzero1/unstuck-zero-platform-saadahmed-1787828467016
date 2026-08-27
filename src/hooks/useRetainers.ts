import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabaseClient';
import { useAuth } from '@/contexts/AuthContext';

export function useMyRetainers() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['retainers', 'mine', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('retainers')
        .select('*, developer:profiles!retainers_developer_id_fkey(id, full_name, avatar_url, skills, rating, is_online, hourly_rate)')
        .eq('user_id', user.id)
        .in('status', ['active', 'paused', 'pending'])
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
}

export function useDevRetainers() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['retainers', 'dev', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('retainers')
        .select('*, client:profiles!retainers_user_id_fkey(id, full_name, avatar_url)')
        .eq('developer_id', user.id)
        .in('status', ['active', 'paused', 'pending'])
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
}

export function useCreateRetainer() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { developerId: string; hoursPerMonth: number; creditsPerMonth: number; discountPercent: number }) => {
      if (!user) throw new Error('Not authenticated');
      const now = new Date();
      const periodEnd = new Date(now);
      periodEnd.setMonth(periodEnd.getMonth() + 1);
      const { data, error } = await supabase
        .from('retainers')
        .insert({
          user_id: user.id,
          developer_id: params.developerId,
          hours_per_month: params.hoursPerMonth,
          credits_per_month: params.creditsPerMonth,
          discount_percent: params.discountPercent,
          status: 'pending',
          current_period_start: now.toISOString(),
          current_period_end: periodEnd.toISOString(),
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['retainers'] }),
  });
}

export function useUpdateRetainer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: 'active' | 'paused' | 'cancelled' }) => {
      const updates: any = { status };
      if (status === 'active') updates.started_at = new Date().toISOString();
      const { data, error } = await supabase
        .from('retainers')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['retainers'] }),
  });
}

export function useRetainerSessions(retainerId?: string) {
  return useQuery({
    queryKey: ['retainer-sessions', retainerId],
    queryFn: async () => {
      if (!retainerId) return [];
      const { data, error } = await supabase
        .from('retainer_sessions')
        .select('*')
        .eq('retainer_id', retainerId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!retainerId,
  });
}

export const RETAINER_TIERS = [
  { hours: 10, discount: 15, label: '10 hrs/mo' },
  { hours: 20, discount: 20, label: '20 hrs/mo' },
  { hours: 40, discount: 25, label: '40 hrs/mo' },
] as const;

export function calcRetainerPrice(hourlyRate: number, hours: number, discountPercent: number) {
  const discounted = hourlyRate * hours * (1 - discountPercent / 100);
  const platformFee = discounted * 0.2;
  return { total: Math.round(discounted), devEarns: Math.round(discounted - platformFee), savings: Math.round(hourlyRate * hours - discounted) };
}
