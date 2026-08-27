import { CheckCircle2, Copy, Loader2, ShieldCheck } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuditLog, useSessionReceipt, useIssueReceipt } from "@/hooks/useAuditLog";
import { eventLabel, shortHash } from "@/lib/trust";

interface WorkRecordTimelineProps {
  sessionId: string | null;
  canIssueReceipt?: boolean;
}

export default function WorkRecordTimeline({ sessionId, canIssueReceipt = true }: WorkRecordTimelineProps) {
  const { data: events = [], isLoading } = useAuditLog(sessionId);
  const { data: receipt } = useSessionReceipt(sessionId);
  const issueReceipt = useIssueReceipt();

  const handleIssue = async () => {
    if (!sessionId) return;
    try {
      const created = await issueReceipt.mutateAsync(sessionId);
      toast.success(`Receipt ${created.public_id} issued`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not issue receipt");
    }
  };

  return (
    <div className="rounded-lg border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border p-4">
        <div>
          <p className="font-pixel text-sm font-semibold">Work record</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Append-only. {events.length} event{events.length === 1 ? "" : "s"} recorded.
          </p>
        </div>
        <ShieldCheck className="h-4 w-4 text-accent" />
      </div>

      <div className="p-4">
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading work record...</p>
        ) : events.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Nothing recorded yet. Events are written automatically as the session progresses.
          </p>
        ) : (
          <ol className="relative space-y-3 border-l border-border pl-5">
            {events.map((event) => (
              <li key={event.id} className="relative">
                <span className="absolute -left-[25px] top-1.5 flex h-3 w-3 items-center justify-center rounded-full border border-accent bg-background">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                </span>
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <p className="text-sm font-medium">{eventLabel(event.event_type)}</p>
                  <span className="text-xs text-muted-foreground">
                    {new Date(event.created_at).toLocaleString()}
                  </span>
                </div>
                <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                  #{event.seq} · {shortHash(event.event_hash, 6)}
                </p>
              </li>
            ))}
          </ol>
        )}
      </div>

      <div className="border-t border-border p-4">
        {receipt ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-accent">
              <CheckCircle2 className="h-4 w-4" />
              Verification receipt issued
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <code className="rounded-[0.25rem] bg-muted px-2 py-1 font-mono text-xs">{receipt.public_id}</code>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  navigator.clipboard.writeText(`${window.location.origin}/verify/${receipt.public_id}`);
                  toast.success("Verification link copied");
                }}
              >
                <Copy className="mr-1.5 h-3.5 w-3.5" />
                Copy link
              </Button>
              <Link
                to={`/verify/${receipt.public_id}`}
                className="text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
              >
                Open public receipt
              </Link>
            </div>
            <p className="font-mono text-[11px] text-muted-foreground">
              Root {shortHash(receipt.root_hash, 10)}
            </p>
          </div>
        ) : canIssueReceipt ? (
          <Button
            variant="outline"
            className="w-full"
            onClick={handleIssue}
            disabled={issueReceipt.isPending || events.length === 0}
          >
            {issueReceipt.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Seal record and issue verification receipt
          </Button>
        ) : null}
      </div>
    </div>
  );
}
