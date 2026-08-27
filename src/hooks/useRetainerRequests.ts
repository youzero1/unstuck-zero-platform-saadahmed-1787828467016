import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useAuth } from '@/contexts/AuthContext';

export interface RetainerRequest {
  id: string;
  retainer_id: string;
  client_id: string;
  developer_id: string;
  title: string;
  description: string | null;
  priority: 'normal' | 'urgent' | 'fire';
  status: 'queued' | 'in_progress' | 'done' | 'cancelled';
  estimated_hours: number | null;
  actual_hours: number | null;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
}

export interface RetainerRequestMessage {
  id: string;
  request_id: string;
  sender_id: string;
  content: string;
  created_at: string;
}

export function useRetainerRequests(retainerId: string | undefined) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['retainer-requests', retainerId],
    queryFn: async () => {
      if (!retainerId) return [];
      const { data, error } = await supabase
        .from('retainer_requests')
        .select('*')
        .eq('retainer_id', retainerId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as RetainerRequest[];
    },
    enabled: !!retainerId,
  });

  // Realtime subscription for request changes
  useEffect(() => {
    if (!retainerId) return;
    const channel = supabase
      .channel(`retainer-requests:${retainerId}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'retainer_requests',
        filter: `retainer_id=eq.${retainerId}`,
      }, () => {
        queryClient.invalidateQueries({ queryKey: ['retainer-requests', retainerId] });
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [retainerId, queryClient]);

  return query;
}

export function useCreateRetainerRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      retainer_id: string;
      client_id: string;
      developer_id: string;
      title: string;
      description?: string;
      priority?: 'normal' | 'urgent' | 'fire';
    }) => {
      const { data, error } = await supabase
        .from('retainer_requests')
        .insert({
          retainer_id: params.retainer_id,
          client_id: params.client_id,
          developer_id: params.developer_id,
          title: params.title,
          description: params.description || null,
          priority: params.priority || 'normal',
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['retainer-requests', data.retainer_id] });
    },
  });
}

export function useUpdateRetainerRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      id: string;
      status?: string;
      estimated_hours?: number;
      actual_hours?: number;
    }) => {
      const updates: any = { updated_at: new Date().toISOString() };
      if (params.status) updates.status = params.status;
      if (params.estimated_hours !== undefined) updates.estimated_hours = params.estimated_hours;
      if (params.actual_hours !== undefined) updates.actual_hours = params.actual_hours;
      if (params.status === 'done') updates.completed_at = new Date().toISOString();

      const { data, error } = await supabase
        .from('retainer_requests')
        .update(updates)
        .eq('id', params.id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['retainer-requests', data.retainer_id] });
    },
  });
}

export function useRetainerRequestMessages(requestId: string | null) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['retainer-request-messages', requestId],
    queryFn: async () => {
      if (!requestId) return [];
      const { data, error } = await supabase
        .from('retainer_request_messages')
        .select('*')
        .eq('request_id', requestId)
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data as RetainerRequestMessage[];
    },
    enabled: !!requestId,
  });

  // Realtime subscription for messages
  useEffect(() => {
    if (!requestId) return;
    const channel = supabase
      .channel(`request-messages:${requestId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'retainer_request_messages',
        filter: `request_id=eq.${requestId}`,
      }, () => {
        queryClient.invalidateQueries({ queryKey: ['retainer-request-messages', requestId] });
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [requestId, queryClient]);

  return query;
}

export function useSendRetainerMessage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { request_id: string; content: string }) => {
      if (!user) throw new Error('Not authenticated');
      const { data, error } = await supabase
        .from('retainer_request_messages')
        .insert({
          request_id: params.request_id,
          sender_id: user.id,
          content: params.content,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['retainer-request-messages', data.request_id] });
    },
  });
}
