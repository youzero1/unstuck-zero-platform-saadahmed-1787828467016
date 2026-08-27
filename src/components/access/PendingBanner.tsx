import { Clock, Lock } from "lucide-react";
import { useAccess } from "@/hooks/useAccess";

/**
 * Slim status strip shown across the app while someone waits for approval.
 */
export function PendingBanner() {
  const { approved, denied } = useAccess();

  if (approved) return null;

  return (
    <div className="flex items-center gap-3 border-b border-accent/30 bg-accent/10 px-4 py-2 text-xs sm:px-6">
      {denied ? (
        <Lock className="h-4 w-4 shrink-0 text-muted-foreground" />
      ) : (
        <Clock className="h-4 w-4 shrink-0 text-accent" />
      )}
      <p className="text-muted-foreground">
        {denied ? (
          <>
            <span className="font-pixel text-foreground">Access closed.</span> Your early access
            request was not approved this round. Reply to our email if you think that is a mistake.
          </>
        ) : (
          <>
            <span className="font-pixel text-foreground">Early access pending.</span> Look around
            freely. Building, summoning a developer, and buying credits unlock once you are
            approved.
          </>
        )}
      </p>
    </div>
  );
}

export default PendingBanner;
