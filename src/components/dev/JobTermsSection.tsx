import { FileCheck2, ShieldCheck } from "lucide-react";
import DocumentAcknowledgement from "@/components/trust/DocumentAcknowledgement";
import { shortHash } from "@/lib/trust";
import { GOVERNING_JURISDICTION, LEGAL_DISCLAIMER } from "@/lib/legal/clauses";
import { MASTER_TITLES, masterReferenceLine, type MasterAudience } from "@/lib/legal/master";

export interface TermsDocument {
  id: string;
  title: string;
  version?: string;
  body: string;
}

interface JobTermsSectionProps {
  /** Task-order documents only: scope and acceptance criteria. */
  documents: TermsDocument[];
  acks: Record<string, string>;
  onToggleAck: (id: string) => void;
  legalName: string;
  hash: string;
  clientName: string;
  sessionId: string;
  budgetUsd: number;
  credits: number;
  masterVersion: string;
  masterSignedAt?: string | null;
  audience?: MasterAudience;
  onViewMaster?: () => void;
}

/**
 * The per-summon task order. The heavy legal terms are already signed in the
 * master agreement, so this only shows what changes job to job.
 */
export default function JobTermsSection({
  documents,
  acks,
  onToggleAck,
  legalName,
  hash,
  clientName,
  sessionId,
  budgetUsd,
  credits,
  masterVersion,
  masterSignedAt,
  audience = "developer",
  onViewMaster,
}: JobTermsSectionProps) {
  return (
    <section className="rounded-xl border border-border bg-muted/20 p-5 md:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 font-pixel text-sm font-bold text-foreground">
          <FileCheck2 className="h-4 w-4 text-accent" /> Task order for this job
        </h3>
        <span className="flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 font-mono text-[11px] text-accent">
          <ShieldCheck className="h-3.5 w-3.5" />
          {hash ? `Terms hash ${shortHash(hash)}` : "Sealing terms…"}
        </span>
      </div>

      <div className="mb-4 grid gap-1.5 rounded-lg border border-border bg-background/40 p-4 font-sans text-xs text-muted-foreground">
        <p>
          <span className="text-foreground/90">Client:</span> {clientName}
        </p>
        <p>
          <span className="text-foreground/90">Developer:</span> {legalName || "You"}
        </p>
        <p>
          <span className="text-foreground/90">Session:</span> <span className="font-mono">{sessionId}</span>
        </p>
        <p>
          <span className="text-foreground/90">Fee:</span>{" "}
          {budgetUsd.toLocaleString(undefined, { style: "currency", currency: "USD" })} ({credits} credits)
        </p>
        <p>
          <span className="text-foreground/90">Governing law:</span> {GOVERNING_JURISDICTION}
        </p>
      </div>

      <div className="space-y-2.5">
        {documents.map((d) => (
          <DocumentAcknowledgement
            key={d.id}
            id={d.id}
            title={d.title}
            {...(d.version !== undefined ? { version: d.version } : {})}
            body={d.body}
            acknowledged={!!acks[d.id]}
            onAcknowledge={onToggleAck}
          />
        ))}
      </div>

      <div className="mt-4 rounded-lg border border-accent/25 bg-accent/[0.05] p-4">
        <p className="flex items-center gap-2 font-sans text-xs font-semibold text-foreground">
          <ShieldCheck className="h-3.5 w-3.5 text-accent" /> Already covered, nothing to re-read
        </p>
        <p className="mt-1.5 font-sans text-[13px] leading-6 text-muted-foreground">
          {masterReferenceLine(masterVersion, masterSignedAt)}
        </p>
        {onViewMaster && (
          <button
            type="button"
            onClick={onViewMaster}
            className="mt-2 font-sans text-xs font-medium text-accent hover:underline"
          >
            Read your {MASTER_TITLES[audience]}
          </button>
        )}
      </div>

      <p className="mt-3 font-sans text-[11px] leading-5 text-muted-foreground">{LEGAL_DISCLAIMER}</p>
    </section>
  );
}
