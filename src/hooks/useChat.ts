import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useAuth } from '@/contexts/AuthContext';

export interface ChatMessage {
  id: string;
  help_request_id: string;
  sender_id: string;
  content: string;
  type: 'text' | 'code' | 'system';
  created_at: string;
  sender_name?: string;
  sender_avatar?: string;
}

interface HelpRequestInfo {
  id: string;
  requester_id: string;
  developer_id: string | null;
  status: string;
  description: string | null;
}

export function useChat(helpRequestId: string | null) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [helpRequest, setHelpRequest] = useState<HelpRequestInfo | null>(null);
  const [profileCache, setProfileCache] = useState<Record<string, { name: string; avatar: string | null }>>({});
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  // Fetch profiles for sender info
  const fetchProfile = useCallback(async (userId: string) => {
    if (profileCache[userId]) return profileCache[userId];
    const { data } = await supabase.from('public_profiles' as any).select('full_name, avatar_url').eq('id', userId).single();
    const profile = { name: data?.full_name || 'User', avatar: data?.avatar_url || null };
    setProfileCache(prev => ({ ...prev, [userId]: profile }));
    return profile;
  }, [profileCache]);

  // Fetch help request info
  useEffect(() => {
    if (!helpRequestId) return;
    (async () => {
      const { data } = await supabase.from('help_requests').select('id, requester_id, developer_id, status, description').eq('id', helpRequestId).single();
      if (data) setHelpRequest(data as HelpRequestInfo);
    })();
  }, [helpRequestId]);

  // Fetch message history
  useEffect(() => {
    if (!helpRequestId) return;
    setIsLoading(true);
    (async () => {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('help_request_id', helpRequestId)
        .order('created_at', { ascending: true });

      if (!error && data) {
        // Fetch profiles for all unique senders
        const senderIds = [...new Set(data.map((m: any) => m.sender_id))];
        const profiles: Record<string, { name: string; avatar: string | null }> = {};
        await Promise.all(senderIds.map(async (id) => {
          const p = await fetchProfile(id);
          profiles[id] = p;
        }));

        setMessages(data.map((m: any) => ({
          ...m,
          sender_name: profiles[m.sender_id]?.name,
          sender_avatar: profiles[m.sender_id]?.avatar,
        })));
      }
      setIsLoading(false);
    })();
  }, [helpRequestId]);

  // Subscribe to realtime
  useEffect(() => {
    if (!helpRequestId) return;

    const channel = supabase
      .channel(`chat:${helpRequestId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `help_request_id=eq.${helpRequestId}`,
      }, async (payload) => {
        const msg = payload.new as any;
        // Don't add if already exists (optimistic)
        setMessages(prev => {
          if (prev.some(m => m.id === msg.id)) return prev;
          const profile = profileCache[msg.sender_id];
          return [...prev, {
            ...msg,
            sender_name: profile?.name || 'User',
            sender_avatar: profile?.avatar || null,
          }];
        });
        // Fetch profile if missing
        if (!profileCache[msg.sender_id]) {
          const p = await fetchProfile(msg.sender_id);
          setMessages(prev => prev.map(m =>
            m.id === msg.id ? { ...m, sender_name: p.name, sender_avatar: p.avatar } : m
          ));
        }
      })
      .subscribe();

    channelRef.current = channel;
    return () => { supabase.removeChannel(channel); };
  }, [helpRequestId, profileCache, fetchProfile]);

  // Send message
  const sendMessage = useCallback(async (content: string, type: 'text' | 'code' = 'text') => {
    if (!helpRequestId || !user || !content.trim()) return;

    const optimisticId = crypto.randomUUID();
    const optimisticMsg: ChatMessage = {
      id: optimisticId,
      help_request_id: helpRequestId,
      sender_id: user.id,
      content: content.trim(),
      type,
      created_at: new Date().toISOString(),
      sender_name: 'You',
      sender_avatar: '',
    };

    // Optimistic add
    setMessages(prev => [...prev, optimisticMsg]);

    const { data, error } = await supabase.from('messages').insert({
      help_request_id: helpRequestId,
      sender_id: user.id,
      content: content.trim(),
      type,
    }).select().single();

    if (error) {
      // Remove optimistic message on error
      setMessages(prev => prev.filter(m => m.id !== optimisticId));
      throw error;
    }

    // Replace optimistic with real
    if (data) {
      setMessages(prev => prev.map(m =>
        m.id === optimisticId ? { ...m, id: (data as any).id } : m
      ));
    }
  }, [helpRequestId, user]);

  return { messages, sendMessage, isLoading, helpRequest };
}
