import { useMemo, useState } from "react";
import { Link, useParams } from "@/lib/router-compat";
import { ArrowLeft, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import SecurityChecklist from "@/components/security/SecurityChecklist";
import SecurityFindings from "@/components/security/SecurityFindings";
import {
  useIssueCertificate,
  useRaiseFinding,
  useRecordControl,
  useReviewCertificate,
  useSecurityControls,
  useSecurityFindings,
  useSecurityReview,
  useUpdateFindingStatus,
  type SecurityControlResult,
} from "@/hooks/useSecurityReview";
import { STANDARD_VERSION, TOTAL_CONTROLS, type ControlResult } from "@/lib/security/standard";

export default function SecurityReviewPage() {
  const { reviewId } = useParams<{ reviewId: string }>();
  const { user } = useAuth();
  const [outOfScope, setOutOfScope] = useState("");
  const [busyControl, setBusyControl] = useState<string | null>(null);

  const { data: review, isLoading } = useSecurityReview(reviewId ?? null);
  const { data: controls } = useSecurityControls(reviewId ?? null);
  const { data: findings } = useSecurityFindings(reviewId ?? null);
  const { data: certificate } = useReviewCertificate(reviewId ?? null);

  const recordControl = useRecordControl();
  const raiseFinding = useRaiseFinding();
  const updateStatus = useUpdateFindingStatus();
  const issueCertificate = useIssueCertificate();

  const isReviewer = !!user && review?.reviewer_id === user.id;
  const isClient = !!user && review?.client_id === user.id;

  const results = useMemo(() => {
    const map: Record<string, SecurityControlResult> = {};
    for (const c of controls ?? []) map[c.control_id] = c;
    return map;
  }, [controls]);

  const examined = Object.keys(results).length;
  const coveragePct = Math.round((examined / TOTAL_CONTROLS) * 100);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    );
  }

  if (!review) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background text-foreground">
        <p className="text-sm text-muted-foreground">This security review is not available.</p>
        <Link to="/dashboard">
          <Button variant="outline">Back to dashboard</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background px-6 py-8 text-foreground">
      <div className="mx-auto max-w-5xl">
        <Link to="/dashboard" className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>

        <div className="rounded-lg border border-border bg-card p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                Human security review · {review.standard_version || STANDARD_VERSION}
              </p>
              <h1 className="mt-2 font-pixel text-3xl text-foreground">{review.app_name}</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Status: {review.status} · {examined} of {TOTAL_CONTROLS} controls examined ({coveragePct}%)
              </p>
            </div>
            {certificate && (
              <Link to={`/certificate/${certificate.public_id}`}>
                <Button className="gap-2">
                  <ShieldCheck className="h-4 w-4" />
                  View certificate
                </Button>
              </Link>
            )}
          </div>
          <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-muted">
            <div className="h-full bg-accent transition-all" style={{ width: `${coveragePct}%` }} />
          </div>
        </div>

        <div className="mt-8 space-y-6">
          <SecurityChecklist
            results={results}
            readOnly={!isReviewer || !!certificate}
            busyControlId={busyControl}
            onRecord={(controlId, result: ControlResult, note) => {
              setBusyControl(controlId);
              recordControl.mutate(
                { reviewId: review.id, controlId, result, note },
                {
                  onError: (e: unknown) => toast.error((e as Error).message),
                  onSettled: () => setBusyControl(null),
                },
              );
            }}
          />

          <SecurityFindings
            findings={findings ?? []}
            canRaise={isReviewer && !certificate}
            canResolve={(isReviewer || isClient) && !certificate}
            onRaise={(input) =>
              raiseFinding.mutate(
                { reviewId: review.id, ...input },
                { onError: (e: unknown) => toast.error((e as Error).message) },
              )
            }
            onStatusChange={(findingId, status) =>
              updateStatus.mutate({ reviewId: review.id, findingId, status })
            }
          />

          {isReviewer && !certificate && (
            <div className="rounded-lg border border-accent/30 bg-accent/10 p-6">
              <h3 className="font-pixel text-xl text-foreground">Issue the certificate</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Issuing seals the checklist and the finding record, publishes a public certificate for
                the owner, and writes the issuance into the session's hash-chained work record. It
                cannot be edited afterwards.
              </p>
              <Textarea
                value={outOfScope}
                onChange={(e) => setOutOfScope(e.target.value)}
                placeholder="Anything explicitly out of scope for this review (shown on the certificate)"
                className="mt-4 min-h-[70px]"
              />
              <Button
                className="mt-4 gap-2"
                disabled={examined === 0 || issueCertificate.isPending}
                onClick={() =>
                  issueCertificate.mutate(
                    { reviewId: review.id, outOfScope },
                    {
                      onSuccess: () => toast.success("Certificate issued"),
                      onError: (e: unknown) => toast.error((e as Error).message),
                    },
                  )
                }
              >
                {issueCertificate.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
                Issue certificate
              </Button>
              {examined === 0 && (
                <p className="mt-2 text-xs text-muted-foreground">Record at least one control result first.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
