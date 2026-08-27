import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useAuth } from '@/contexts/AuthContext';
import { createNotification } from '@/lib/notifications';

export function useMessages(helpRequestId: string | null) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['messages', helpRequestId],
    queryFn: async () => {
      if (!helpRequestId) return [];
      const { data, error } = await supabase.from('messages').select('*').eq('help_request_id', helpRequestId).order('created_at', { ascending: true });
      if (error) throw error;
      return data;
    },
    enabled: !!helpRequestId,
  });

  useEffect(() => {
    if (!helpRequestId) return;
    const channel = supabase
      .channel(`messages:${helpRequestId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `help_request_id=eq.${helpRequestId}`,
      }, (payload) => {
        queryClient.setQueryData(['messages', helpRequestId], (old: any[] | undefined) => [
          ...(old || []),
          payload.new,
        ]);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [helpRequestId, queryClient]);

  return query;
}

export function useSendMessage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: { help_request_id: string; content: string; type?: 'text' | 'code' | 'system' }) => {
      if (!user) throw new Error('Not authenticated');
      const { data, error } = await supabase.from('messages').insert({
        help_request_id: params.help_request_id,
        sender_id: user.id,
        content: params.content,
        type: params.type ?? 'text',
      }).select().single();
      if (error) throw error;
      // Notify the other participant
      const { data: req } = await supabase.from('help_requests').select('requester_id, developer_id').eq('id', params.help_request_id).single();
      if (req) {
        const recipientId = req.requester_id === user!.id ? req.developer_id : req.requester_id;
        if (recipientId) {
          createNotification(recipientId, 'message', 'New Message', params.content.slice(0, 100), { help_request_id: params.help_request_id });
        }
      }
      return data!;
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['messages', data.help_request_id] });
    },
  });
}
