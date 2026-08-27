import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { trustLogEvent } from "@/lib/trustLogEvent.functions";
import { trustIssueReceipt } from "@/lib/trustIssueReceipt.functions";

export interface AuditEvent {
  id: string;
  session_id: string;
  work_pack_id: string | null;
  seq: number;
  actor_id: string | null;
  actor_role: string;
  event_type: string;
  payload: Record<string, unknown>;
  prev_hash: string;
  event_hash: string;
  created_at: string;
}

export interface VerificationReceipt {
  public_id: string;
  root_hash: string;
  event_count: number;
  issued_at: string;
}

export function useAuditLog(sessionId: string | null) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["audit-events", sessionId],
    enabled: !!sessionId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("audit_events")
        .select("*")
        .eq("session_id", sessionId)
        .order("seq", { ascending: true });
      if (error) throw error;
      return (data ?? []) as AuditEvent[];
    },
  });

  useEffect(() => {
    if (!sessionId) return;
    const channel = supabase
      .channel(`audit-events-${sessionId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "audit_events", filter: `session_id=eq.${sessionId}` },
        () => {
          queryClient.invalidateQueries({ queryKey: ["audit-events", sessionId] });
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [sessionId, queryClient]);

  return query;
}

export function useLogAuditEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      sessionId: string;
      eventType: string;
      payload?: Record<string, unknown>;
    }) => {
      return await trustLogEvent({
        data: {
          session_id: input.sessionId,
          event_type: input.eventType,
          payload: input.payload ?? {},
        },
      });
    },
    onSuccess: (_data, input) => {
      queryClient.invalidateQueries({ queryKey: ["audit-events", input.sessionId] });
    },
  });
}

export function useSessionReceipt(sessionId: string | null) {
  return useQuery({
    queryKey: ["verification-receipt", sessionId],
    enabled: !!sessionId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("verification_receipts")
        .select("public_id, root_hash, event_count, issued_at")
        .eq("session_id", sessionId)
        .maybeSingle();
      if (error) throw error;
      return (data as VerificationReceipt) ?? null;
    },
  });
}

export function useIssueReceipt() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (sessionId: string) => {
      const data = await trustIssueReceipt({ data: { session_id: sessionId } });
      return data.receipt as VerificationReceipt;
    },
    onSuccess: (_receipt, sessionId) => {
      queryClient.invalidateQueries({ queryKey: ["verification-receipt", sessionId] });
      queryClient.invalidateQueries({ queryKey: ["work-pack", sessionId] });
    },
  });
}
