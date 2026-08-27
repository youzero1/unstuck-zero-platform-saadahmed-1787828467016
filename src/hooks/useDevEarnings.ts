import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabaseClient';
import { useAuth } from '@/contexts/AuthContext';

export interface DevEarning {
  id: string;
  dev_id: string;
  job_session_id: string | null;
  amount_credits: number;
  amount_usd: number;
  status: 'pending' | 'available' | 'paid_out' | 'refunded';
  available_at: string | null;
  paid_out_at: string | null;
  stripe_transfer_id: string | null;
  created_at: string;
}

export function useDevEarnings() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['dev-earnings', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('dev_earnings')
        .select('*')
        .eq('dev_id', user.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []) as DevEarning[];
    },
    enabled: !!user,
  });
}

export function useEarningsSummary() {
  const { data: earnings } = useDevEarnings();
  
  const pending = (earnings || [])
    .filter(e => e.status === 'pending')
    .reduce((sum, e) => sum + e.amount_credits, 0);
  
  const available = (earnings || [])
    .filter(e => e.status === 'available')
    .reduce((sum, e) => sum + e.amount_credits, 0);
  
  const paidOut = (earnings || [])
    .filter(e => e.status === 'paid_out')
    .reduce((sum, e) => sum + e.amount_credits, 0);

  const total = pending + available + paidOut;

  // Group by month for chart
  const monthlyEarnings = (earnings || []).reduce((acc, e) => {
    if (e.status === 'refunded') return acc;
    const month = new Date(e.created_at).toISOString().slice(0, 7); // YYYY-MM
    acc[month] = (acc[month] || 0) + e.amount_credits;
    return acc;
  }, {} as Record<string, number>);

  return { pending, available, paidOut, total, monthlyEarnings, earnings: earnings || [] };
}
