import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabaseClient';
import { useAuth } from '@/contexts/AuthContext';
import { calcFees, getPrice, type JobType, type DevTier } from '@/lib/pricing';
import { computePayout, clearingHoldHours, type EarningFlags } from '@/lib/economics';


export interface JobSession {
  id: string;
  help_request_id: string;
  dev_id: string;
  client_id: string;
  status: 'active' | 'pending_approval' | 'revision' | 'approved' | 'disputed' | 'cancelled' | 'auto_approved';
  job_type: string;
  tier: DevTier;
  credits_charged: number;
  platform_fee_credits: number;
  dev_earnings_credits: number;
  completion_summary: string | null;
  revision_count: number;
  marked_complete_at: string | null;
  auto_approve_at: string | null;
  resolved_at: string | null;
  created_at: string;
  updated_at: string;
}

export function useJobSession(helpRequestId: string | null) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['job-session', helpRequestId],
    queryFn: async () => {
      if (!helpRequestId) return null;
      const { data, error } = await supabase
        .from('job_sessions')
        .select('*')
        .eq('help_request_id', helpRequestId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data as JobSession | null;
    },
    enabled: !!helpRequestId && !!user,
  });
}

export function useMyJobSessions(role: 'dev' | 'client') {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['job-sessions', role, user?.id],
    queryFn: async () => {
      if (!user) return [];
      const col = role === 'dev' ? 'dev_id' : 'client_id';
      const { data, error } = await supabase
        .from('job_sessions')
        .select('*')
        .eq(col, user.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []) as JobSession[];
    },
    enabled: !!user,
  });
}

export function useCreateJobSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      helpRequestId: string;
      devId: string;
      clientId: string;
      jobType: JobType;
      tier: DevTier; // from matched dev's profile, NOT client-chosen
      flags?: EarningFlags; // training, rating, speed, revisions, platform-funded
    }) => {
      const credits = getPrice(params.jobType);
      const payout = computePayout(credits, params.tier, params.jobType, params.flags || {});
      const { data, error } = await supabase
        .from('job_sessions')
        .insert({
          help_request_id: params.helpRequestId,
          dev_id: params.devId,
          client_id: params.clientId,
          job_type: params.jobType,
          tier: params.tier,
          credits_charged: credits,
          platform_fee_credits: payout.platformFee,
          dev_earnings_credits: payout.totalCredits,
          status: 'active',
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['job-session'] }),
  });
}


export function useMarkComplete() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: { sessionId: string; summary: string }) => {
      const now = new Date().toISOString();
      const autoApproveAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
      const { error } = await supabase
        .from('job_sessions')
        .update({
          status: 'pending_approval',
          completion_summary: params.summary,
          marked_complete_at: now,
          auto_approve_at: autoApproveAt,
        })
        .eq('id', params.sessionId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['job-session'] }),
  });
}

export function useApproveSession() {
  const qc = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (sessionId: string) => {
      // Get session info first
      const { data: session } = await supabase
        .from('job_sessions')
        .select('*')
        .eq('id', sessionId)
        .single();
      if (!session) throw new Error('Session not found');

      // Update session
      const { error } = await supabase
        .from('job_sessions')
        .update({ status: 'approved', resolved_at: new Date().toISOString() })
        .eq('id', sessionId);
      if (error) throw error;

      // Create earnings record, pending until the clearing hold elapses
      const tier = ((session as any).tier as DevTier) || 'verified';
      const payout = computePayout(
        session.credits_charged,
        tier,
        ((session as any).job_type as JobType) || 'feature',
        {},
      );
      const availableAt = new Date(Date.now() + clearingHoldHours(tier) * 60 * 60 * 1000).toISOString();
      await supabase.from('dev_earnings').insert({
        dev_id: session.dev_id,
        job_session_id: sessionId,
        amount_credits: session.dev_earnings_credits,
        amount_usd: session.dev_earnings_credits / 10,
        base_share: payout.baseShare,
        multiplier:
          session.credits_charged > 0
            ? session.dev_earnings_credits / (session.credits_charged * payout.baseShare)
            : 1,
        bonus_breakdown: payout.activeBonuses.map((b) => ({ id: b.id, label: b.label, value: b.value })),
        status: 'pending',
        available_at: availableAt,
      });


      // Increment completed jobs
      const { error: rpcError } = await supabase.rpc('increment_completed_jobs', { dev_user_id: session.dev_id });
      if (rpcError) {
        // Fallback: direct update
        await supabase.from('profiles')
          .update({ total_completed_jobs: (session as any).total_completed_jobs + 1 })
          .eq('id', session.dev_id);
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['job-session'] });
      qc.invalidateQueries({ queryKey: ['dev-earnings'] });
    },
  });
}

export function useRequestRevision() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (sessionId: string) => {
      const { data: session } = await supabase
        .from('job_sessions')
        .select('revision_count')
        .eq('id', sessionId)
        .single();
      const { error } = await supabase
        .from('job_sessions')
        .update({
          status: 'revision',
          revision_count: (session?.revision_count || 0) + 1,
          auto_approve_at: null,
        })
        .eq('id', sessionId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['job-session'] }),
  });
}

export function useDisputeSession() {
  const qc = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: async (params: { sessionId: string; reason: string }) => {
      const { error: e1 } = await supabase
        .from('job_sessions')
        .update({ status: 'disputed', auto_approve_at: null })
        .eq('id', params.sessionId);
      if (e1) throw e1;

      const { error: e2 } = await supabase.from('disputes').insert({
        job_session_id: params.sessionId,
        opened_by: user!.id,
        reason: params.reason,
      });
      if (e2) throw e2;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['job-session'] }),
  });
}

export function useCancelSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (sessionId: string) => {
      const { error } = await supabase
        .from('job_sessions')
        .update({ status: 'cancelled', resolved_at: new Date().toISOString() })
        .eq('id', sessionId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['job-session'] }),
  });
}
