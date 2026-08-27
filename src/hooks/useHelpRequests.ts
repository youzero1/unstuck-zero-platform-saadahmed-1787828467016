import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabaseClient';
import { useAuth } from '@/contexts/AuthContext';
import { createNotification } from '@/lib/notifications';
import { getPrice, calcFees } from '@/lib/pricing';
import { isVisibleToDev } from '@/lib/broadcast';


const RICH_SELECT = `
  *,
  project:projects!help_requests_project_id_fkey(id, name, description, tech_stack),
  requester:profiles!help_requests_requester_id_fkey(id, full_name, avatar_url, rating, total_sessions)
`;

export function useMyHelpRequests() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['help-requests', 'mine', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase.from('help_requests').select(RICH_SELECT).eq('requester_id', user.id).order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
}

export function useIncomingRequests() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['help-requests', 'incoming', user?.id],
    queryFn: async () => {
      if (!user) return [];
      // Fetch requests that are:
      // 1. Matched to this dev (matched_developer_id = me)
      // 2. In open_queue (visible to all devs)
      // 3. Pending with no developer assigned
      const { data, error } = await supabase
        .from('help_requests')
        .select(RICH_SELECT)
        .or(`matched_developer_id.eq.${user.id},status.eq.open_queue,and(status.eq.pending,developer_id.is.null)`)
        .in('status', ['pending', 'matching', 'matched', 'open_queue'])
        .order('created_at', { ascending: false });
      if (error) throw error;
      // Ranked broadcasting: best-matched devs see the job first, then it widens.
      return (data || []).filter((r: any) => isVisibleToDev(r, user.id));
    },
    enabled: !!user,
    refetchInterval: 10000, // Poll every 10s for new requests
  });
}


export function useActiveHelpRequests() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['help-requests', 'active', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('help_requests')
        .select(RICH_SELECT)
        .or(`requester_id.eq.${user.id},developer_id.eq.${user.id}`)
        .in('status', ['matched', 'accepted', 'active', 'in_progress'])
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
}

export function useCreateHelpRequest() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      description?: string;
      prompt?: string;
      credits_offered?: number;
      developer_id?: string;
      project_id?: string;
      request_type?: string;
      tech_stack?: string[];
      brief?: Record<string, any> | null;
    }) => {
      if (!user) throw new Error('Not authenticated');
      const { data, error } = await supabase.from('help_requests').insert({
        requester_id: user.id,
        description: params.description,
        prompt: params.prompt,
        credits_offered: params.credits_offered ?? 50,
        developer_id: params.developer_id,
        project_id: params.project_id,
        request_type: params.request_type || 'bug_fix',
        tech_stack: params.tech_stack,
        brief: params.brief ?? null,
        status: 'pending',
      } as any).select().single();
      if (error) throw error;
      // Notify matched dev if one was specified
      if (data.developer_id) {
        createNotification(data.developer_id, 'help_request', 'New Help Request', params.description || 'Someone needs your help!', { help_request_id: data.id });
      }
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['help-requests'] }),
  });
}

export function useAcceptHelpRequest() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (requestId: string) => {
      if (!user) throw new Error('Not authenticated');
      // Use the race-condition safe claim function
      const { data, error } = await supabase.rpc('claim_help_request', {
        p_request_id: requestId,
        p_developer_id: user.id,
      });
      if (error) throw error;
      if (!data) throw new Error('Request already claimed by another developer');
      // Fetch full request details for session creation
      const { data: req } = await supabase.from('help_requests').select('requester_id, request_type, credits_offered').eq('id', requestId).single();
      if (!req) throw new Error('Request not found');

      // Fetch dev tier
      const { data: devProfile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
      const tier = 'verified'; // Default tier; could be derived from profile

      // Map request_type to job type
      const typeMap: Record<string, string> = { verify: 'verify', tiny_fix: 'tiny_fix', bug: 'bug', bug_fix: 'bug', feature: 'feature', feature_build: 'feature', uiux: 'feature', performance: 'feature', integration: 'feature', sprint: 'sprint', architecture: 'sprint', deploy: 'feature', general: 'bug', appstore: 'appstore', security: 'security', security_review: 'security' };
      const jobType = (typeMap[(req as any).request_type] || 'bug') as any;

      // Create job session
      const credits = (req as any).credits_offered || getPrice(jobType);
      const { platformFee, devEarnings } = calcFees(credits, tier);
      await supabase.from('job_sessions').insert({
        help_request_id: requestId,
        dev_id: user.id,
        client_id: req.requester_id,
        job_type: jobType,
        tier,
        credits_charged: credits,
        platform_fee_credits: platformFee,
        dev_earnings_credits: devEarnings,
        status: 'active',
      });

      // Update help_request status to active
      await supabase.from('help_requests').update({ status: 'active', started_at: new Date().toISOString() }).eq('id', requestId);

      // Notify the client, session starting
      createNotification(req.requester_id, 'session_start', 'Your dev is here!', 'Session is starting, join now to watch your dev work.', { help_request_id: requestId, action_url: `/session/${requestId}` });

      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['help-requests'] }),
  });
}

export function usePassHelpRequest() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (requestId: string) => {
      if (!user) throw new Error('Not authenticated');
      // For matched requests, expire the match to move to next dev
      // For open queue, just hide locally (we don't modify the DB)
      const { data: req } = await supabase
        .from('help_requests')
        .select('status, matched_developer_id')
        .eq('id', requestId)
        .single();

      if (req?.matched_developer_id === user.id) {
        // Expire this match
        await supabase.rpc('expire_match', { p_request_id: requestId });
        // Notify the client about re-matching
        const { data: fullReq } = await supabase.from('help_requests').select('requester_id').eq('id', requestId).single();
        if (fullReq?.requester_id) {
          createNotification(fullReq.requester_id, 'system', 'Finding a new match', 'Your previous developer passed. We\'re matching you with someone else.', { help_request_id: requestId });
        }
      }
      return requestId;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['help-requests'] }),
  });
}

export function useCompleteHelpRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ requestId, rating }: { requestId: string; rating?: number }) => {
      const { data: request, error: fetchErr } = await supabase.from('help_requests').select('*').eq('id', requestId).single();
      if (fetchErr || !request) throw fetchErr || new Error('Not found');

      const creditsPaid = (request as any).credits_offered;

      const { error } = await supabase.from('help_requests').update({
        status: 'completed',
        completed_at: new Date().toISOString(),
        credits_paid: creditsPaid,
        rating,
      }).eq('id', requestId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['help-requests'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });
}
