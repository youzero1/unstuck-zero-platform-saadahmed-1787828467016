import { useEffect } from "react";
import { useNavigate } from "@/lib/router-compat";
import { useNotifications, type Notification } from "@/hooks/useNotifications";
import { toast } from "sonner";

const typeIcons: Record<string, string> = {
  help_request: "//",
  match_found: ">>",
  message: ">",
  session_start: ">>",
  session_end: "<<",
  review: "**",
  system: "!",
  credit: "+",
};

export default function NotificationToast() {
  const { onNewNotification } = useNotifications();
  const navigate = useNavigate();

  useEffect(() => {
    onNewNotification((n: Notification) => {
      const actionUrl = n.metadata?.['action_url'];
      const helpRequestId = n.metadata?.['help_request_id'];

      if (n.type === 'session_start' && helpRequestId) {
        toast(`${n.title}`, {
          description: n.body || undefined,
          duration: 8000,
          action: {
            label: "Join Session",
            onClick: () => navigate(`/session/${helpRequestId}`),
          },
        });
      } else if (n.type === 'match_found' && helpRequestId) {
        toast(`${n.title}`, {
          description: n.body || undefined,
          duration: 8000,
          action: {
            label: "Join Session",
            onClick: () => navigate(`/session/${helpRequestId}`),
          },
        });
      } else {
        toast(`${typeIcons[n.type] || "!"} ${n.title}`, {
          description: n.body || undefined,
          duration: 5000,
          action: actionUrl ? {
            label: "View",
            onClick: () => navigate(actionUrl),
          } : undefined,
        });
      }
    });
  }, [onNewNotification, navigate]);

  return null;
}
