import { useState, useEffect, useCallback, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabaseClient';
import { useAuth } from '@/contexts/AuthContext';
import { useJobSession, JobSession } from './useJobSession';
import { useChat } from './useChat';

export interface SessionParticipant {
  id: string;
  name: string;
  avatar: string | null;
  role: 'client' | 'developer';
  isOnline: boolean;
}

export interface SessionFile {
  path: string;
  content: string;
}

export function useSessionData(helpRequestId: string | null) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: jobSession, isLoading: sessionLoading } = useJobSession(helpRequestId);
  const chat = useChat(helpRequestId);
  const [participants, setParticipants] = useState<SessionParticipant[]>([]);
  const [activeFile, setActiveFile] = useState<string | null>(null);
  const [files, setFiles] = useState<SessionFile[]>([]);
  const [sharedCode, setSharedCode] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const presenceChannelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const codeChannelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  // Fetch help request details
  const { data: helpRequest } = useQuery({
    queryKey: ['session-help-request', helpRequestId],
    queryFn: async () => {
      if (!helpRequestId) return null;
      const { data, error } = await supabase
        .from('help_requests')
        .select(`
          *,
          project:projects!help_requests_project_id_fkey(id, name, description, tech_stack)
        `)
        .eq('id', helpRequestId)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!helpRequestId,
  });

  // Fetch project files when session starts
  useEffect(() => {
    if (!helpRequest?.project_id) return;
    (async () => {
      const { data } = await supabase
        .from('project_files')
        .select('path, content')
        .eq('project_id', helpRequest.project_id)
        .order('path');
      if (data && data.length > 0) {
        setFiles(data as SessionFile[]);
        setActiveFile(data[0]!.path);
        setSharedCode(data[0]!.content || "");
      }
    })();
  }, [helpRequest?.project_id]);

  // Determine user role
  const userRole: 'client' | 'developer' | null = jobSession
    ? user?.id === jobSession.dev_id ? 'developer' : user?.id === jobSession.client_id ? 'client' : null
    : null;

  // Presence channel for online status
  useEffect(() => {
    if (!helpRequestId || !user) return;

    const channel = supabase.channel(`session-presence:${helpRequestId}`, {
      config: { presence: { key: user.id } },
    });

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const onlineIds = new Set(Object.keys(state));
        setParticipants(prev => prev.map(p => ({ ...p, isOnline: onlineIds.has(p.id) })));
        setIsConnected(true);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({ user_id: user.id, role: userRole });
        }
      });

    presenceChannelRef.current = channel;
    return () => { supabase.removeChannel(channel); };
  }, [helpRequestId, user, userRole]);

  // Real-time code sync channel
  useEffect(() => {
    if (!helpRequestId) return;

    const channel = supabase.channel(`session-code:${helpRequestId}`);
    channel
      .on('broadcast', { event: 'code_update' }, (payload) => {
        if (payload["payload"]?.["sender_id"] !== user?.id) {
          setSharedCode(payload["payload"]["code"]);
          if (payload["payload"]["file"]) {
            setActiveFile(payload["payload"]["file"]);
          }
        }
      })
      .on('broadcast', { event: 'file_select' }, (payload) => {
        if (payload["payload"]?.["sender_id"] !== user?.id) {
          setActiveFile(payload["payload"]["file"]);
          // Load file content
          const f = files.find(f => f.path === payload["payload"]["file"]);
          if (f) setSharedCode(f.content);
        }
      })
      .subscribe();

    codeChannelRef.current = channel;
    return () => { supabase.removeChannel(channel); };
  }, [helpRequestId, user?.id, files]);

  // Fetch participant profiles
  useEffect(() => {
    if (!jobSession) return;
    (async () => {
      const ids = [jobSession.client_id, jobSession.dev_id].filter(Boolean);
      const { data } = await supabase.from('public_profiles' as any).select('id, full_name, avatar_url, role').in('id', ids);
      if (data) {
        setParticipants(data.map(p => ({
          id: p.id,
          name: p.full_name || 'User',
          avatar: p.avatar_url,
          role: p.id === jobSession.dev_id ? 'developer' : 'client',
          isOnline: false,
        })));
      }
    })();
  }, [jobSession]);

  // Broadcast code changes (dev only)
  const broadcastCodeUpdate = useCallback((code: string, file?: string) => {
    if (!codeChannelRef.current || !user) return;
    codeChannelRef.current.send({
      type: 'broadcast',
      event: 'code_update',
      payload: { code, file: file || activeFile, sender_id: user.id },
    });
  }, [user, activeFile]);

  // Broadcast file selection
  const broadcastFileSelect = useCallback((file: string) => {
    if (!codeChannelRef.current || !user) return;
    codeChannelRef.current.send({
      type: 'broadcast',
      event: 'file_select',
      payload: { file, sender_id: user.id },
    });
  }, [user]);

  // Select a file
  const selectFile = useCallback((path: string) => {
    setActiveFile(path);
    const f = files.find(f => f.path === path);
    if (f) setSharedCode(f.content);
    broadcastFileSelect(path);
  }, [files, broadcastFileSelect]);

  // Update code
  const updateCode = useCallback((code: string) => {
    setSharedCode(code);
    // Update local file cache
    setFiles(prev => prev.map(f => f.path === activeFile ? { ...f, content: code } : f));
    broadcastCodeUpdate(code);
  }, [activeFile, broadcastCodeUpdate]);

  // Save file to database
  const saveFile = useCallback(async (path: string, content: string) => {
    if (!helpRequest?.project_id) return;
    await supabase
      .from('project_files')
      .upsert({ project_id: helpRequest.project_id, path, content }, { onConflict: 'project_id,path' });
  }, [helpRequest?.project_id]);

  // Session timer
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!jobSession?.created_at) return;
    const start = new Date(jobSession.created_at).getTime();
    const tick = () => setElapsed(Math.floor((Date.now() - start) / 1000));
    tick();
    const iv = setInterval(tick, 1000);
    return () => clearInterval(iv);
  }, [jobSession?.created_at]);

  const formatTime = (s: number) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return h > 0
      ? `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
      : `${m}:${String(sec).padStart(2, '0')}`;
  };

  return {
    helpRequest,
    jobSession,
    sessionLoading,
    chat,
    participants,
    userRole,
    isConnected,
    files,
    activeFile,
    sharedCode,
    selectFile,
    updateCode,
    saveFile,
    elapsed,
    formatTime: () => formatTime(elapsed),
  };
}
