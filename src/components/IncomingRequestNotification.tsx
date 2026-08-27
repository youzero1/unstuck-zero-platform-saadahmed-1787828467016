import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Clock, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/contexts/AuthContext";
import { useAcceptHelpRequest, usePassHelpRequest } from "@/hooks/useHelpRequests";
import { playIncomingRequestSound } from "@/lib/sounds";
import { PixelLightning } from "@/components/PixelIcons";
import { useNavigate } from "@/lib/router-compat";
import { useQueryClient } from "@tanstack/react-query";
import { isVisibleToDev, secondsUntilVisible } from "@/lib/broadcast";


interface IncomingRequest {
  id: string;
  description: string | null;
  request_type: string | null;
  credits_offered: number;
  created_at: string;
  specialty: string | null;
  tech_stack: string[] | null;
  requester_id: string;
  status: string;
  matched_developer_id: string | null;
}

/**
 * Global component that listens for incoming help requests via Supabase Realtime
 * and shows toast-style notifications + browser notifications.
 * Mount this inside DevPortal or at app root for devs.
 */
export default function IncomingRequestNotification() {
  const { user, profile } = useAuth();
  const acceptRequest = useAcceptHelpRequest();
  const passRequest = usePassHelpRequest();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [popup, setPopup] = useState<IncomingRequest | null>(null);
  const channelRef = useRef<any>(null);
  const notifiedIds = useRef<Set<string>>(new Set());
  const waveTimers = useRef<ReturnType<typeof setTimeout>[]>([]);


  const isDev = profile?.['role'] === "developer";
  const isOnline = (profile as any)?.is_online === true;

  // Request browser notification permission on mount
  useEffect(() => {
    if (isDev && "Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, [isDev]);

  const handleIncoming = useCallback((request: IncomingRequest) => {
    if (notifiedIds.current.has(request.id)) return;
    notifiedIds.current.add(request.id);

    // Play sound
    playIncomingRequestSound();

    // Show popup
    setPopup(request);

    // Browser notification
    if ("Notification" in window && Notification.permission === "granted") {
      const typeLabel = request.request_type?.replace(/_/g, " ") || "Help";
      const n = new Notification("🟧 New SUMMON Request", {
        body: `${typeLabel}, ${request.credits_offered} credits\n${request.description?.slice(0, 80) || "No description"}`,
        icon: "/favicon.ico",
        tag: `summon-request-${request.id}`,
      });
      n.onclick = () => { window.focus(); n.close(); };
    }

    // Invalidate queries so the dashboard list updates
    queryClient.invalidateQueries({ queryKey: ["help-requests", "incoming"] });

    // Auto-dismiss popup after 30s
    setTimeout(() => {
      setPopup((cur) => (cur?.id === request.id ? null : cur));
    }, 30000);
  }, [queryClient]);

  // Subscribe to realtime changes
  useEffect(() => {
    if (!user || !isDev) return;

    const channel = supabase
      .channel("dev-incoming-requests")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "help_requests",
        },
        (payload: any) => {
          const row = payload.new as IncomingRequest;
          if (!row) return;

          // Show notification if:
          // 1. Request is matched to this dev
          // 2. Request is in open_queue (visible to all devs)
          // 3. Request is pending with no dev assigned
          const isForMe = row.matched_developer_id === user.id;
          const isOpenQueue = row.status === "open_queue";
          const isPendingOpen = row.status === "pending" && !row.matched_developer_id;

          if (isForMe || isOpenQueue || isPendingOpen) {
            // Only notify on new/matching statuses
            if (["pending", "matching", "matched", "open_queue"].includes(row.status)) {
              // Ranked broadcasting: wait for this dev's wave to open.
              if (isVisibleToDev(row as any, user.id)) {
                handleIncoming(row);
              } else {
                const wait = secondsUntilVisible(row as any, user.id);
                if (wait > 0 && wait <= 600) {
                  const timer = setTimeout(() => handleIncoming(row), wait * 1000);
                  waveTimers.current.push(timer);
                }
              }
            }
          }

        }
      )
      .subscribe();

    channelRef.current = channel;

    return () => {
      waveTimers.current.forEach(clearTimeout);
      waveTimers.current = [];
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };

  }, [user, isDev, handleIncoming]);

  const handleAccept = async () => {
    if (!popup) return;
    try {
      await acceptRequest.mutateAsync(popup.id);
      setPopup(null);
      toast.success("Request accepted! Opening session...");
      navigate(`/session/${popup.id}`);
    } catch (err: any) {
      toast.error(err.message || "Failed to accept");
    }
  };

  const handleDecline = async () => {
    if (!popup) return;
    try {
      await passRequest.mutateAsync(popup.id);
      setPopup(null);
      toast("Passed, sent to next developer");
    } catch (err: any) {
      toast.error(err.message || "Failed to pass");
    }
  };

  const handleDismiss = () => setPopup(null);

  if (!isDev) return null;

  return (
    <AnimatePresence>
      {popup && (
        <motion.div
          initial={{ opacity: 0, y: -80, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -80, scale: 0.95 }}
          transition={{ type: "spring", damping: 20, stiffness: 300 }}
          className="fixed top-4 right-4 z-[100] w-[380px] max-w-[calc(100vw-32px)]"
        >
          <div className="bg-card border-2 border-accent/50 rounded-xl shadow-2xl shadow-accent/10 overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 bg-accent/10 border-b border-accent/20">
              <div className="flex items-center gap-2">
                <PixelLightning size={16} />
                <span className="font-pixel text-sm font-bold text-accent">
                  Incoming Request
                </span>
              </div>
              <button
                onClick={handleDismiss}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-4 space-y-3">
              {/* Type + Credits */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  {popup.request_type?.replace(/_/g, " ") || "Help Request"}
                </span>
                <span className="font-pixel text-lg font-bold text-accent">
                  {popup.credits_offered} cr
                </span>
              </div>

              {/* Description */}
              <p className="text-sm text-foreground leading-relaxed line-clamp-3">
                {popup.description || "No description provided"}
              </p>

              {/* Tech stack */}
              {popup.tech_stack && popup.tech_stack.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {popup.tech_stack.map((t) => (
                    <span
                      key={t}
                      className="px-2 py-0.5 rounded-full bg-muted text-muted-foreground text-[10px] font-medium"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}

              {/* Time */}
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Clock className="w-3 h-3" />
                <span>Just now</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 p-4 pt-0">
              <Button
                variant="outline"
                size="sm"
                onClick={handleDecline}
                disabled={passRequest.isPending}
                className="flex-1 rounded-full"
              >
                Decline
              </Button>
              <Button
                size="sm"
                onClick={handleAccept}
                disabled={acceptRequest.isPending}
                className="flex-1 rounded-full bg-accent text-white hover:opacity-90 font-pixel gap-1.5"
              >
                <Zap className="w-3.5 h-3.5" />
                {acceptRequest.isPending ? "Accepting..." : "Accept"}
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
