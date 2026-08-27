import { useQuery } from "@tanstack/react-query";
import { Clock, Lock, CheckCircle2 } from "lucide-react";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/contexts/AuthContext";
import { useAccess } from "@/hooks/useAccess";

/**
 * Shows a pending person where they stand in the early access queue.
 */
export function EarlyAccessStatusCard() {
  const { user } = useAuth();
  const { approved, denied, requestedAt } = useAccess();

  const { data: position } = useQuery({
    queryKey: ["early-access-position", user?.id, requestedAt],
    enabled: !!user && !approved && !denied,
    queryFn: async () => {
      const since = requestedAt ?? new Date().toISOString();
      const { count } = await supabase
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("access_status", "pending")
        .lte("access_requested_at", since);
      return (count ?? 0) || 1;
    },
  });

  if (approved) return null;

  return (
    <div className="editorial-card mb-6 p-5">
      <div className="flex items-start gap-3">
        {denied ? (
          <Lock className="mt-0.5 h-5 w-5 text-muted-foreground" />
        ) : (
          <Clock className="mt-0.5 h-5 w-5 text-accent" />
        )}
        <div className="flex-1">
          <h2 className="font-pixel text-base font-bold text-foreground">
            {denied ? "Early access not approved" : "You are on the early access list"}
          </h2>
          {denied ? (
            <p className="mt-1 text-sm text-muted-foreground">
              We could not approve this account for the current round. Reply to our email if you
              would like another look.
            </p>
          ) : (
            <>
              <p className="mt-1 text-sm text-muted-foreground">
                {position ? `Position #${position} in the queue. ` : ""}
                We review new requests every weekday. You will get an email the moment you are in.
              </p>
              <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-accent" /> Finish your profile so review is
                  quick
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-accent" /> Work through the Academy while
                  you wait
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-accent" /> Browse developers and see how
                  summoning works
                </li>
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default EarlyAccessStatusCard;
