import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate, Link } from "@/lib/router-compat";
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/lib/supabaseClient";
import { trustVerifyReceipt } from "@/lib/trustVerifyReceipt.functions";
import { eventLabel } from "@/lib/trust";

interface VerifyResult {
  found: boolean;
  valid?: boolean;
  chain_intact?: boolean;
  root_matches?: boolean;
  receipt?: {
    public_id: string;
    root_hash: string;
    terms_hash: string;
    event_count: number;
    first_event_at: string | null;
    last_event_at: string | null;
    issued_at: string;
  };
  recomputed_root?: string;
  events?: { seq: number; event_type: string; event_hash: string; created_at: string }[];
  error?: string;
}

const HashRow = ({ label, value }: { label: string; value: string }) => (
  <div className="min-w-0">
    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
    <p className="mt-1 break-all font-mono text-xs text-foreground/90">{value}</p>
  </div>
);

const Verify = () => {
  const { publicId } = useParams<{ publicId: string }>();
  const navigate = useNavigate();
  const [input, setInput] = useState(publicId ?? "");
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [loading, setLoading] = useState(false);

  const runVerify = useCallback(async (id: string) => {
    if (!id.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      try {
        const data = await trustVerifyReceipt({ data: { public_id: id.trim().toUpperCase() } });
        setResult(data as VerifyResult);
      } catch {
        setResult({ found: false, error: "Receipt not found" });
      }
    } catch {
      setResult({ found: false, error: "Verification failed. Please try again." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (publicId) {
      setInput(publicId);
      runVerify(publicId);
    }
  }, [publicId, runVerify]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = input.trim().toUpperCase();
    if (!id) return;
    if (id !== publicId) navigate(`/verify/${id}`);
    else runVerify(id);
  };

  const receipt = result?.receipt;
  const isValid = result?.found && result?.valid;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-4xl px-6 py-16">
        <Link
          to="/trust"
          className="mb-10 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft size={16} />
          Back to Trust
        </Link>

        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
          <ShieldCheck className="h-3.5 w-3.5" />
          Verify a work record
        </div>

        <h1 className="font-pixel text-4xl font-bold leading-tight md:text-5xl">
          Check a session receipt.
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">
          Enter a receipt ID to confirm that a live SUMMON session existed, that both parties accepted the same
          terms, and that the work record has not been altered since. No private source code, messages, or
          payment details are exposed.
        </p>

        <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value.toUpperCase())}
            placeholder="RECEIPT-ID"
            className="font-mono uppercase"
            aria-label="Receipt ID"
          />
          <Button type="submit" disabled={loading || !input.trim()}>
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
            Verify
          </Button>
        </form>

        {result && !result.found && (
          <div className="mt-10 flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/10 p-5">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
            <div>
              <p className="font-semibold">No receipt found</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {result.error ?? "That receipt ID does not match any certified SUMMON session."}
              </p>
            </div>
          </div>
        )}

        {result?.found && receipt && (
          <div className="mt-10 space-y-6">
            <div
              className={`flex items-start gap-3 rounded-lg border p-5 ${
                isValid
                  ? "border-accent/40 bg-accent/10"
                  : "border-destructive/40 bg-destructive/10"
              }`}
            >
              {isValid ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
              ) : (
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
              )}
              <div>
                <p className="font-pixel text-lg font-semibold">
                  {isValid ? "Verified" : "Verification failed"}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {isValid
                    ? `This session produced ${receipt.event_count} recorded events, and the full chain recomputes to the committed root hash.`
                    : "The stored work record does not recompute to the committed root hash. This receipt should not be trusted."}
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-border bg-card p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Receipt
                </p>
                <p className="mt-1 font-mono text-lg">{receipt.public_id}</p>
                <p className="mt-3 text-sm text-muted-foreground">
                  Issued {new Date(receipt.issued_at).toLocaleString()}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-card p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Session window
                </p>
                <p className="mt-1 text-sm">
                  {receipt.first_event_at ? new Date(receipt.first_event_at).toLocaleString() : "-"}
                </p>
                <p className="text-sm text-muted-foreground">
                  to {receipt.last_event_at ? new Date(receipt.last_event_at).toLocaleString() : "-"}
                </p>
              </div>
            </div>

            <div className="space-y-4 rounded-lg border border-border bg-card p-5">
              <HashRow label="Committed root hash" value={receipt.root_hash} />
              <HashRow label="Recomputed root hash" value={result.recomputed_root ?? "-"} />
              <HashRow label="Accepted terms hash" value={receipt.terms_hash || "-"} />
              <div className="flex flex-wrap gap-4 pt-1 text-sm">
                <span className={result.chain_intact ? "text-accent" : "text-destructive"}>
                  Chain {result.chain_intact ? "intact" : "broken"}
                </span>
                <span className={result.root_matches ? "text-accent" : "text-destructive"}>
                  Root {result.root_matches ? "matches" : "mismatch"}
                </span>
              </div>
              <Button variant="outline" size="sm" onClick={() => runVerify(receipt.public_id)} disabled={loading}>
                <RefreshCw className={`mr-2 h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
                Recompute and check again
              </Button>
            </div>

            <div className="rounded-lg border border-border bg-card p-5">
              <h2 className="mb-4 text-xl font-bold">Recorded events</h2>
              <ol className="relative space-y-3 border-l border-border pl-5">
                {(result.events ?? []).map((event) => (
                  <li key={event.seq} className="relative">
                    <span className="absolute -left-[25px] top-1.5 flex h-3 w-3 items-center justify-center rounded-full border border-accent bg-background">
                      <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                    </span>
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <p className="text-sm font-medium">{eventLabel(event.event_type)}</p>
                      <span className="text-xs text-muted-foreground">
                        {new Date(event.created_at).toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-0.5 break-all font-mono text-[11px] text-muted-foreground">
                      #{event.seq} · {event.event_hash}
                    </p>
                  </li>
                ))}
              </ol>
              <p className="mt-5 text-sm text-muted-foreground">
                Event names, order, and timestamps are public. Scope, budget, messages, payloads, and source
                code are never included in a receipt.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Verify;
