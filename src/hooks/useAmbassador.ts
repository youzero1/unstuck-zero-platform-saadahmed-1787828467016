import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/contexts/AuthContext";

export type Ambassador = {
  id: string;
  user_id: string;
  handle: string;
  display_name: string;
  bio: string | null;
  city: string | null;
  country: string | null;
  track: string;
  avatar_url: string | null;
  links: Record<string, string>;
  tier: string;
  points: number;
  status: string;
  approved_at: string;
};

export type AmbassadorEvent = {
  id: string;
  ambassador_id: string;
  slug: string;
  title: string;
  description: string | null;
  cover_url: string | null;
  playbook_key: string | null;
  starts_at: string;
  ends_at: string | null;
  timezone: string;
  location_type: string;
  venue: string | null;
  online_url: string | null;
  capacity: number | null;
  external_links: Record<string, string>;
  status: string;
};

/** The signed-in user's ambassador record, if they have one. */
export function useMyAmbassador() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["ambassador", "me", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ambassadors")
        .select("*")
        .eq("user_id", user!.id)
        .maybeSingle();
      if (error) throw error;
      return (data as Ambassador | null) ?? null;
    },
  });
}

/** The signed-in user's most recent ambassador application. */
export function useMyAmbassadorApplication() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["ambassador", "application", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ambassador_applications")
        .select("*")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return (data as any) ?? null;
    },
  });
}

export function usePlaybooks() {
  return useQuery({
    queryKey: ["ambassador", "playbooks"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("event_playbooks")
        .select("*")
        .eq("active", true)
        .order("sort");
      if (error) throw error;
      return (data as any[]) || [];
    },
  });
}

export function useAmbassadorResources() {
  return useQuery({
    queryKey: ["ambassador", "resources"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ambassador_resources")
        .select("*")
        .eq("active", true)
        .order("sort");
      if (error) throw error;
      return (data as any[]) || [];
    },
  });
}

export function useMyEvents(ambassadorId?: string) {
  return useQuery({
    queryKey: ["ambassador", "events", ambassadorId],
    enabled: !!ambassadorId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ambassador_events")
        .select("*")
        .eq("ambassador_id", ambassadorId!)
        .order("starts_at", { ascending: false });
      if (error) throw error;
      return (data as AmbassadorEvent[]) || [];
    },
  });
}

export function useMyMembers(ambassadorId?: string) {
  return useQuery({
    queryKey: ["ambassador", "members", ambassadorId],
    enabled: !!ambassadorId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ambassador_members")
        .select("*")
        .eq("ambassador_id", ambassadorId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data as any[]) || [];
    },
  });
}

export function usePointsLedger(ambassadorId?: string) {
  return useQuery({
    queryKey: ["ambassador", "points", ambassadorId],
    enabled: !!ambassadorId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ambassador_points_ledger")
        .select("*")
        .eq("ambassador_id", ambassadorId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data as any[]) || [];
    },
  });
}

export function useEventRsvps(eventId?: string) {
  return useQuery({
    queryKey: ["ambassador", "rsvps", eventId],
    enabled: !!eventId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("event_rsvps")
        .select("*")
        .eq("event_id", eventId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data as any[]) || [];
    },
  });
}

export function useSaveEvent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<AmbassadorEvent> & { id?: string }) => {
      if (payload.id) {
        const { id, ...rest } = payload;
        const { data, error } = await supabase
          .from("ambassador_events")
          .update(rest)
          .eq("id", id)
          .select()
          .single();
        if (error) throw error;
        return data as AmbassadorEvent;
      }
      const { data, error } = await supabase
        .from("ambassador_events")
        .insert(payload)
        .select()
        .single();
      if (error) throw error;
      return data as AmbassadorEvent;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["ambassador", "events"] }),
  });
}

/** Public: one active ambassador by handle. */
export function usePublicAmbassador(handle?: string) {
  return useQuery({
    queryKey: ["ambassador", "public", handle],
    enabled: !!handle,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ambassadors")
        .select("*")
        .eq("handle", handle!)
        .eq("status", "active")
        .maybeSingle();
      if (error) throw error;
      return (data as Ambassador | null) ?? null;
    },
  });
}

export function usePublicEvents(ambassadorId?: string) {
  return useQuery({
    queryKey: ["ambassador", "public-events", ambassadorId],
    enabled: !!ambassadorId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ambassador_events")
        .select("*")
        .eq("ambassador_id", ambassadorId!)
        .in("status", ["published", "completed"])
        .order("starts_at", { ascending: true });
      if (error) throw error;
      return (data as AmbassadorEvent[]) || [];
    },
  });
}

/** Public: every published or completed event across all ambassadors. */
export function useAllPublicEvents() {
  return useQuery({
    queryKey: ["ambassador", "all-public-events"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ambassador_events")
        .select("*, ambassadors(handle, display_name, city, country, avatar_url)")
        .in("status", ["published", "completed"])
        .order("starts_at", { ascending: true });
      if (error) throw error;
      return (data as any[]) || [];
    },
  });
}

/**
 * Public event by slug. In preview mode the status filter is dropped so the
 * ambassador who owns the event (or an admin) can see it before it is live.
 * Row level security still hides other people's unpublished events.
 */
export function usePublicEvent(slug?: string, preview = false) {
  return useQuery({
    queryKey: ["ambassador", "public-event", slug, preview],
    enabled: !!slug,
    queryFn: async () => {
      let q = supabase
        .from("ambassador_events")
        .select("*, ambassadors(handle, display_name, city, avatar_url)")
        .eq("slug", slug!);
      if (!preview) q = q.in("status", ["published", "completed"]);
      const { data, error } = await q.maybeSingle();
      if (error) throw error;
      return (data as any) ?? null;
    },
  });
}


export function useAmbassadorWall() {
  return useQuery({
    queryKey: ["ambassador", "wall"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ambassadors")
        .select("*")
        .eq("status", "active")
        .order("points", { ascending: false });
      if (error) throw error;
      return (data as Ambassador[]) || [];
    },
  });
}

/** One event owned by the signed-in ambassador. */
export function useEvent(eventId?: string) {
  return useQuery({
    queryKey: ["ambassador", "event", eventId],
    enabled: !!eventId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ambassador_events")
        .select("*")
        .eq("id", eventId!)
        .maybeSingle();
      if (error) throw error;
      return (data as AmbassadorEvent | null) ?? null;
    },
  });
}

export function useEventRecap(eventId?: string) {
  return useQuery({
    queryKey: ["ambassador", "recap", eventId],
    enabled: !!eventId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("event_recaps")
        .select("*")
        .eq("event_id", eventId!)
        .maybeSingle();
      if (error) throw error;
      return (data as any) ?? null;
    },
  });
}

export function useSubmitRecap() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Record<string, unknown> & { id?: string }) => {
      const { id, ...rest } = payload;
      const q = id
        ? supabase.from("event_recaps").update(rest).eq("id", id)
        : supabase.from("event_recaps").insert(rest);
      const { data, error } = await q.select().single();
      if (error) throw error;
      return data as any;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["ambassador", "recap"] });
      qc.invalidateQueries({ queryKey: ["ambassador", "events"] });
    },
  });
}

/** Admin: all ambassador applications. */
export function useAmbassadorApplications() {
  return useQuery({
    queryKey: ["ambassador", "admin", "applications"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ambassador_applications")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data as any[]) || [];
    },
  });
}

export function useUpdateApplication() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...patch }: { id: string } & Record<string, unknown>) => {
      const { error } = await supabase.from("ambassador_applications").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["ambassador", "admin", "applications"] }),
  });
}

/** Admin: recaps awaiting review. */
export function usePendingRecaps() {
  return useQuery({
    queryKey: ["ambassador", "admin", "recaps"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("event_recaps")
        .select("*, ambassador_events(title, starts_at), ambassadors(display_name, handle)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data as any[]) || [];
    },
  });
}

/** Admin: all events with their ambassador, newest first. */
export function useAdminEvents() {
  return useQuery({
    queryKey: ["ambassador", "admin", "events"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ambassador_events")
        .select("*, ambassadors(display_name, handle, city)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data as any[]) || [];
    },
  });
}
