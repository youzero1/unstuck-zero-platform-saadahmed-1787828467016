import { useQuery } from "@tanstack/react-query";
import { Link } from "@/lib/router-compat";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { supabase } from "@/lib/supabaseClient";

const STATUS_LABEL: Record<string, string> = {
  requested: "Awaiting reviewer",
  in_review: "Review in progress",
  completed: "Review complete",
  certified: "Certificate issued",
};

export default function SessionSecurityReviewCard({ sessionId }: { sessionId: string | null }) {
  const { data: review } = useQuery({
    queryKey: ["session-security-review", sessionId],
    enabled: !!sessionId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("security_reviews")
        .select("id, status, standard_version, certificate_public_id")
        .eq("session_id", sessionId)
        .maybeSingle();
      if (error) throw error;
      return data as
        | { id: string; status: string; standard_version: string; certificate_public_id: string | null }
        | null;
    },
  });

  if (!review) return null;

  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-4 w-4 text-accent" />
        <h3 className="text-sm font-semibold text-foreground">Security review</h3>
        <span className="ml-auto text-xs text-muted-foreground">{review.standard_version}</span>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        {STATUS_LABEL[review.status] ?? review.status}
      </p>
      <div className="mt-3 flex flex-wrap gap-4">
        <Link
          to={`/security-review/${review.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:text-accent/80"
        >
          Open review workspace <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        {review.certificate_public_id && (
          <Link
            to={`/certificate/${review.certificate_public_id}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground hover:text-accent"
          >
            View certificate <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}
