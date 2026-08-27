import { Link } from "@/lib/router-compat";
import { ArrowRight, Clock, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMyAmbassador, useMyAmbassadorApplication } from "@/hooks/useAmbassador";
import { useAuth } from "@/contexts/AuthContext";

export const APPLICATION_STATUS_COPY: Record<string, string> = {
  submitted: "Application pending review",
  reviewing: "Application in review",
  interview_invited: "Interview invite sent, check your email",
  waitlisted: "Waitlisted for the next class",
  approved: "You are an approved ambassador",
  rejected: "Not selected this round",
};

/**
 * One CTA that knows whether the signed in person has already applied, so the
 * "Apply to be an Ambassador" button never shows to someone who is waiting.
 */
export default function AmbassadorApplyCta({
  className = "",
  label = "Apply to be an Ambassador",
}: {
  className?: string;
  label?: string;
}) {
  const { user } = useAuth();
  const { data: ambassador } = useMyAmbassador();
  const { data: application } = useMyAmbassadorApplication();

  const base =
    "rounded-none border-2 border-foreground bg-accent px-7 font-pixel text-base text-accent-foreground shadow-[4px_4px_0_0_hsl(var(--foreground))] transition-transform hover:translate-x-[2px] hover:translate-y-[2px] hover:bg-accent/90 hover:shadow-[2px_2px_0_0_hsl(var(--foreground))]";

  if (user && ambassador) {
    return (
      <Button asChild className={`${base} ${className}`}>
        <Link to="/ambassador">
          Open the Ambassador Center <ArrowRight className="ml-2 h-4 w-4" />
        </Link>
      </Button>
    );
  }

  const status = application?.status as string | undefined;
  if (user && status && status !== "rejected") {
    return (
      <div
        className={`inline-flex items-center gap-2 border-2 border-accent/50 bg-accent/10 px-5 py-3 font-pixel text-sm ${className}`}
      >
        {status === "approved" ? (
          <CheckCircle2 className="h-4 w-4 text-accent" />
        ) : (
          <Clock className="h-4 w-4 text-accent" />
        )}
        <span>{APPLICATION_STATUS_COPY[status] ?? "Application pending review"}</span>
      </div>
    );
  }

  return (
    <Button asChild className={`${base} ${className}`}>
      <Link to="/ambassadors/apply">
        {label} <ArrowRight className="ml-2 h-4 w-4" />
      </Link>
    </Button>
  );
}
