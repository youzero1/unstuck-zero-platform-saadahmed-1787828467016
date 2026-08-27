import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";
import { useMyMasterAcceptance } from "@/hooks/useMasterAgreement";
import { useMySecurityReviews, certificateStatus } from "@/hooks/useSecurityReview";
import { supabase } from "@/lib/supabaseClient";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  FileText,
  ShieldCheck,
  Scroll,
  History,
  Download,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Lock,
  CheckCircle2,
  Clock,
} from "lucide-react";
import {
  MASTER_TITLES,
  MASTER_VERSION,
  masterAgreementText,
  masterReferenceLine,
  type MasterAudience,
} from "@/lib/legal/master";
import { shortHash } from "@/lib/trust";
import { renderAgreement, downloadAgreement } from "@/lib/legal/renderAgreement";

interface WorkPackRecord {
  id: string;
  session_id: string;
  title: string;
  scope: string;
  acceptance_criteria: string;
  budget_cents: number;
  terms_hash: string;
  status: string;
  master_version: string | null;
  created_at: string;
  my_role: "client" | "developer";
  accepted_at: string | null;
  signer_name: string | null;
}

function useMyWorkPackRecords() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["my-work-pack-records", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("work_packs")
        .select(
          `id, session_id, title, scope, acceptance_criteria, budget_cents, terms_hash, status, master_version, created_at, client_id, developer_id,
          acceptances:work_pack_acceptances(party_id, party_role, accepted_at, signer_name)`
        )
        .or(`client_id.eq.${user!.id},developer_id.eq.${user!.id}`)
        .order("created_at", { ascending: false });
      if (error) throw error;

      const rows = (data ?? []) as any[];
      return rows.map((row) => {
        const myAcceptance = row.acceptances?.find((a: any) => a.party_id === user!.id);
        return {
          id: row.id,
          session_id: row.session_id,
          title: row.title,
          scope: row.scope,
          acceptance_criteria: row.acceptance_criteria,
          budget_cents: row.budget_cents,
          terms_hash: row.terms_hash,
          status: row.status,
          master_version: row.master_version,
          created_at: row.created_at,
          my_role: row.client_id === user!.id ? "client" : "developer",
          accepted_at: myAcceptance?.accepted_at ?? null,
          signer_name: myAcceptance?.signer_name ?? null,
        } as WorkPackRecord;
      });
    },
  });
}

function MasterAgreementCard({ audience }: { audience: MasterAudience }) {
  const { profile } = useAuth();
  const { agreement, acceptance, signed, loading } = useMyMasterAcceptance(audience);
  const [expanded, setExpanded] = useState(false);

  const handleDownload = () => {
    const text = masterAgreementText(audience, agreement?.version ?? MASTER_VERSION);
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `summon-master-agreement-${audience}-${agreement?.version ?? MASTER_VERSION}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="rounded-xl border border-border bg-card p-5 text-sm text-muted-foreground">
        Loading agreement status…
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-accent/10 p-2.5 text-accent">
            <Scroll className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-pixel text-sm font-bold text-foreground">{MASTER_TITLES[audience]}</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              {signed
                ? `Signed on ${new Date(acceptance!.accepted_at).toLocaleDateString()}`
                : "Not signed yet"}
            </p>
            {signed && acceptance?.terms_hash && (
              <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                Hash {shortHash(acceptance.terms_hash)}
              </p>
            )}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {signed ? (
            <span className="flex items-center gap-1.5 rounded-full bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent">
              <CheckCircle2 className="h-3.5 w-3.5" /> Active
            </span>
          ) : (
            <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground">
              Pending
            </span>
          )}
        </div>
      </div>

      {signed && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleDownload}>
            <Download className="mr-1.5 h-3.5 w-3.5" />
            Download MSA
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setExpanded(!expanded)}>
            {expanded ? <ChevronUp className="mr-1.5 h-3.5 w-3.5" /> : <ChevronDown className="mr-1.5 h-3.5 w-3.5" />}
            {expanded ? "Hide text" : "View text"}
          </Button>
        </div>
      )}

      {expanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="mt-4 overflow-hidden"
        >
          <pre className="max-h-[400px] overflow-auto rounded-lg border border-border bg-muted/30 p-4 font-mono text-[11px] leading-5 text-foreground/80 whitespace-pre-wrap">
            {masterAgreementText(audience, agreement?.version ?? MASTER_VERSION)}
          </pre>
        </motion.div>
      )}
    </div>
  );
}

function WorkPackCard({ record }: { record: WorkPackRecord }) {
  const [expanded, setExpanded] = useState(false);

  const handleDownload = async () => {
    const { data: acceptances, error } = await supabase
      .from("work_pack_acceptances")
      .select("*")
      .eq("work_pack_id", record.id)
      .order("accepted_at", { ascending: true });
    if (error) return;

    const contents = renderAgreement({
      title: record.title,
      sessionId: record.session_id,
      workPackId: record.id,
      scope: record.scope,
      acceptanceCriteria: record.acceptance_criteria,
      budgetCents: record.budget_cents,
      termsHash: record.terms_hash,
      effectiveAt: record.created_at,
      versions: [],
      parties: (acceptances ?? []).map((a: any) => ({
        role: a.party_role === "client" ? "Client" : "Developer",
        id: a.party_id,
        name: a.signer_name || a.party_role,
        signedAt: a.accepted_at,
        signerName: a.signer_name,
      })),
    });
    downloadAgreement(`summon-task-order-${record.id.slice(0, 8)}.txt`, contents);
  };

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-secondary p-2.5 text-foreground">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <h4 className="font-pixel text-sm font-bold text-foreground">{record.title}</h4>
            <p className="mt-1 text-xs text-muted-foreground">
              {record.my_role === "client" ? "You are the client" : "You are the developer"} ·{" "}
              {new Date(record.created_at).toLocaleDateString()}
            </p>
            <p className="mt-1 font-mono text-[10px] text-muted-foreground">
              Terms hash {shortHash(record.terms_hash)}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {record.accepted_at ? (
            <span className="flex items-center gap-1.5 rounded-full bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent">
              <CheckCircle2 className="h-3.5 w-3.5" /> Accepted
            </span>
          ) : (
            <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground">
              <Clock className="mr-1 inline h-3 w-3" />
              Pending
            </span>
          )}
        </div>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        <div className="rounded-md border border-border bg-muted/20 p-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Fee</p>
          <p className="text-sm font-medium text-foreground">
            {(record.budget_cents / 100).toLocaleString(undefined, { style: "currency", currency: "USD" })}
          </p>
        </div>
        <div className="rounded-md border border-border bg-muted/20 p-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Session</p>
          <p className="truncate font-mono text-xs text-foreground">{record.session_id.slice(0, 12)}…</p>
        </div>
        <div className="rounded-md border border-border bg-muted/20 p-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Governing terms</p>
          <p className="text-xs text-foreground">
            {record.master_version ? `Master agreement ${record.master_version}` : "Standalone terms"}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button variant="outline" size="sm" onClick={() => setExpanded(!expanded)}>
          {expanded ? <ChevronUp className="mr-1.5 h-3.5 w-3.5" /> : <ChevronDown className="mr-1.5 h-3.5 w-3.5" />}
          {expanded ? "Hide details" : "View details"}
        </Button>
        <Button variant="outline" size="sm" onClick={handleDownload}>
          <Download className="mr-1.5 h-3.5 w-3.5" />
          Download task order
        </Button>
        <Link to={`/session/${record.session_id}`}>
          <Button variant="ghost" size="sm">
            Open session
            <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
          </Button>
        </Link>
      </div>

      {expanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="mt-4 overflow-hidden"
        >
          <div className="space-y-3 rounded-lg border border-border bg-muted/20 p-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Scope</p>
              <p className="mt-1 text-sm leading-6 text-foreground/90">{record.scope}</p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Acceptance criteria</p>
              <p className="mt-1 text-sm leading-6 text-foreground/90">{record.acceptance_criteria}</p>
            </div>
            {record.master_version && (
              <p className="text-xs leading-5 text-muted-foreground">
                {masterReferenceLine(record.master_version, record.accepted_at)}
              </p>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}

function SecurityReviewsSection() {
  const { data: reviews = [], isLoading } = useMySecurityReviews();

  if (isLoading) {
    return (
      <div className="rounded-xl border border-border bg-card p-5 text-sm text-muted-foreground">
        Loading security reviews…
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card/50 p-5 text-sm text-muted-foreground">
        No security reviews on record yet.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {reviews.map((review) => {
        const status = review.valid_until ? certificateStatus({ valid_until: review.valid_until, revoked_at: null }) : "current";
        return (
          <div
            key={review.id}
            className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="font-pixel text-sm font-bold text-foreground">{review.app_name}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {review.standard_version} · {new Date(review.created_at).toLocaleDateString()} · {review.status}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                  status === "current"
                    ? "bg-accent/10 text-accent"
                    : status === "expiring"
                    ? "bg-yellow-500/10 text-yellow-600"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {status}
              </span>
              <Link to={`/security-review/${review.id}`}>
                <Button variant="ghost" size="sm">
                  View
                  <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function LegalRecords() {
  const { profile } = useAuth();
  const { data: workPacks = [], isLoading: workPacksLoading } = useMyWorkPackRecords();
  const audiences: MasterAudience[] = ["client", "developer"];

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-8 space-y-8">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-pixel text-2xl md:text-3xl font-bold text-foreground">Legal & Records</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Your signed agreements, task orders, and trust records in one place.
        </p>
      </motion.div>

      {/* Master Agreements */}
      <section className="editorial-card p-5 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-accent" />
          <h2 className="font-pixel text-lg font-bold text-foreground">Master Agreements</h2>
        </div>
        <p className="text-sm text-muted-foreground">
          These are the terms you accepted once. Every task order you sign afterward runs under them.
        </p>
        <div className="space-y-3">
          {audiences.map((audience) => (
            <MasterAgreementCard key={audience} audience={audience} />
          ))}
        </div>
      </section>

      {/* Task Orders / Work Packs */}
      <section className="editorial-card p-5 space-y-4">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-accent" />
          <h2 className="font-pixel text-lg font-bold text-foreground">Task Orders</h2>
        </div>
        <p className="text-sm text-muted-foreground">
          Every session with a scope and fee has a signed task order. Download or review them here.
        </p>
        {workPacksLoading ? (
          <div className="rounded-xl border border-border bg-card p-5 text-sm text-muted-foreground">
            Loading task orders…
          </div>
        ) : workPacks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card/50 p-5 text-sm text-muted-foreground">
            No task orders on record yet.
          </div>
        ) : (
          <div className="space-y-3">
            {workPacks.map((record) => (
              <WorkPackCard key={record.id} record={record} />
            ))}
          </div>
        )}
      </section>

      {/* Security Reviews */}
      <section className="editorial-card p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Lock className="h-5 w-5 text-accent" />
          <h2 className="font-pixel text-lg font-bold text-foreground">Security Reviews</h2>
        </div>
        <p className="text-sm text-muted-foreground">
          Summon Security Standard reviews and certificates tied to your account.
        </p>
        <SecurityReviewsSection />
      </section>

      {/* Verify public records */}
      <section className="editorial-card p-5 space-y-4">
        <div className="flex items-center gap-2">
          <History className="h-5 w-5 text-accent" />
          <h2 className="font-pixel text-lg font-bold text-foreground">Verify a Public Record</h2>
        </div>
        <p className="text-sm text-muted-foreground">
          If you have a public record ID, you can check it has not been altered.
        </p>
        <Link to="/verify">
          <Button variant="outline" className="w-full sm:w-auto">
            Go to verifier
            <ExternalLink className="ml-1.5 h-4 w-4" />
          </Button>
        </Link>
      </section>
    </div>
  );
}
