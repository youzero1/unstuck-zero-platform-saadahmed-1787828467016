import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabaseClient';
import { useAuth } from '@/contexts/AuthContext';

export function useTransactions() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['transactions', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase.from('transactions').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
}

export function useAddCredits() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (amount: number) => {
      if (!user) throw new Error('Not authenticated');
      const { error: txErr } = await supabase.from('transactions').insert({
        user_id: user.id,
        type: 'credit_purchase',
        amount,
        description: `Purchased ${amount} credits`,
      });
      if (txErr) throw txErr;

      const { data: profile } = await supabase.from('profiles').select('credits').eq('id', user.id).single();
      const currentCredits = (profile as any)?.credits ?? 0;
      const { error: upErr } = await supabase.from('profiles').update({ credits: currentCredits + amount }).eq('id', user.id);
      if (upErr) throw upErr;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
  });
}
