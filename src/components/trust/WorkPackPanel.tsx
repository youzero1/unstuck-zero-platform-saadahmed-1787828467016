import { useMemo, useState } from "react";
import { CheckCircle2, Download, FileCheck2, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useWorkPack, useWorkPackAcceptances, useAcceptWorkPack, useCreateWorkPack } from "@/hooks/useWorkPack";
import { shortHash } from "@/lib/trust";
import { ACTIVE_CLAUSES, clauseVersions, GOVERNING_JURISDICTION, LEGAL_DISCLAIMER } from "@/lib/legal/clauses";
import { renderAgreement, downloadAgreement } from "@/lib/legal/renderAgreement";
import DocumentAcknowledgement from "@/components/trust/DocumentAcknowledgement";
import SignatureBlock, { signatureValid } from "@/components/trust/SignatureBlock";

interface WorkPackPanelProps {
  sessionId: string | null;
  canCreate?: boolean;
}

const Section = ({ title, body }: { title: string; body: string }) => (
  <div className="rounded-md border border-border bg-muted/30 p-3">
    <p className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{title}</p>
    <p className="text-sm leading-6 text-foreground/90">{body || "Not specified"}</p>
  </div>
);

export default function WorkPackPanel({ sessionId, canCreate = true }: WorkPackPanelProps) {
  const { user, profile } = useAuth();
  const { data: pack, isLoading } = useWorkPack(sessionId);
  const { data: acceptances = [] } = useWorkPackAcceptances(pack?.id ?? null);
  const acceptWorkPack = useAcceptWorkPack();
  const createWorkPack = useCreateWorkPack();
  const [acks, setAcks] = useState<Record<string, string>>({});
  const [signature, setSignature] = useState("");
  const [draftScope, setDraftScope] = useState("");
  const [draftCriteria, setDraftCriteria] = useState("");
  const [draftBudget, setDraftBudget] = useState("");

  const handleCreate = async () => {
    if (!sessionId) return;
    try {
      await createWorkPack.mutateAsync({
        sessionId,
        scope: draftScope.trim(),
        acceptanceCriteria: draftCriteria.trim(),
        budgetCents: Math.round((parseFloat(draftBudget) || 0) * 100),
      });
      toast.success("Work pack started");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not start the work pack");
    }
  };

  const myAcceptance = useMemo(
    () => acceptances.find((a) => a.party_id === user?.id),
    [acceptances, user?.id],
  );
  const bothAccepted = useMemo(() => {
    if (!pack) return false;
    const clientOk = acceptances.some((a) => a.party_id === pack.client_id);
    const devOk = !pack.developer_id || acceptances.some((a) => a.party_id === pack.developer_id);
    return clientOk && devOk;
  }, [acceptances, pack]);

  if (isLoading) {
    return (
      <div className="rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground">
        Loading work pack...
      </div>
    );
  }

  if (!pack) {
    if (!canCreate) {
      return (
        <div className="rounded-lg border border-dashed border-border bg-card/50 p-4 text-sm text-muted-foreground">
          No work pack is attached to this session yet. The client starts it from their Trust panel, once it exists you
          can review and accept the terms here.
        </div>
      );
    }
    return (
      <div className="rounded-lg border border-dashed border-border bg-card/50 p-4">
        <p className="text-sm text-muted-foreground">
          No work pack is attached to this session yet. Starting one attaches the confidentiality terms, IP
          assignment, scope, and budget to this session and opens the tamper-evident work record.
        </p>
        <div className="mt-4 space-y-3">
          <textarea
            value={draftScope}
            onChange={(e) => setDraftScope(e.target.value)}
            placeholder="Scope: what the developer is being asked to do"
            className="min-h-[72px] w-full resize-none rounded-md border border-border bg-background px-3 py-2 text-sm outline-hidden focus:border-accent"
          />
          <textarea
            value={draftCriteria}
            onChange={(e) => setDraftCriteria(e.target.value)}
            placeholder="Acceptance criteria: how you'll know it's done"
            className="min-h-[60px] w-full resize-none rounded-md border border-border bg-background px-3 py-2 text-sm outline-hidden focus:border-accent"
          />
          <input
            value={draftBudget}
            onChange={(e) => setDraftBudget(e.target.value.replace(/[^0-9.]/g, ""))}
            inputMode="decimal"
            placeholder="Budget in USD"
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-hidden focus:border-accent"
          />
          <Button className="w-full" onClick={handleCreate} disabled={createWorkPack.isPending || !draftScope.trim()}>
            {createWorkPack.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Start the work pack
          </Button>
        </div>
      </div>
    );
  }


  const legalName = (profile as any)?.full_name || "";
  const myRole = pack.client_id === user?.id ? "Client" : "Developer";
  // Packs created under a master agreement are task orders: the NDA and IP
  // clauses were signed once, so we only ask about the job-specific terms.
  const underMaster = !!(pack as any).master_version;
  const documents = [
    { id: "scope", title: "Scope of work", version: "", body: pack.scope },
    { id: "criteria", title: "Acceptance criteria", version: "", body: pack.acceptance_criteria },
    ...(underMaster ? [] : ACTIVE_CLAUSES.map((c) => ({ id: c.id, title: c.title, version: c.version, body: c.body }))),
  ];
  const versions = pack.clause_versions?.length ? pack.clause_versions : clauseVersions();
  const allAcknowledged = documents.every((d) => acks[d.id]);
  const canSign = underMaster ? allAcknowledged : allAcknowledged && signatureValid(signature, legalName || null);


  const toggleAck = (id: string) =>
    setAcks((prev) => {
      const next = { ...prev };
      if (next[id]) delete next[id];
      else next[id] = new Date().toISOString();
      return next;
    });

  const handleAccept = async () => {
    try {
      await acceptWorkPack.mutateAsync({
        pack,
        evidence: { signerName: (underMaster ? legalName : signature).trim(), acknowledgements: acks },
      });
      toast.success(underMaster ? "Task order accepted and recorded" : "Terms accepted and recorded");

    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not record acceptance");
    }
  };

  const handleDownload = () => {
    const find = (id: string) => acceptances.find((a) => a.party_id === id);
    const contents = renderAgreement({
      title: pack.title,
      sessionId: pack.session_id,
      workPackId: pack.id,
      scope: pack.scope,
      acceptanceCriteria: pack.acceptance_criteria,
      budgetCents: pack.budget_cents,
      termsHash: pack.terms_hash,
      effectiveAt: pack.created_at,
      versions,
      parties: [
        {
          role: "Client",
          id: pack.client_id,
          name: find(pack.client_id)?.signer_name || "Client",
          signedAt: find(pack.client_id)?.accepted_at ?? null,
          signerName: find(pack.client_id)?.signer_name ?? null,
        },
        {
          role: "Developer",
          id: pack.developer_id,
          name: (pack.developer_id && find(pack.developer_id)?.signer_name) || "Developer",
          signedAt: pack.developer_id ? find(pack.developer_id)?.accepted_at ?? null : null,
          signerName: pack.developer_id ? find(pack.developer_id)?.signer_name ?? null : null,
        },
      ],
    });
    downloadAgreement(`summon-work-pack-${pack.id.slice(0, 8)}.txt`, contents);
  };

  return (
    <div className="rounded-lg border border-border bg-card">
      <div className="flex items-start justify-between gap-3 border-b border-border p-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <FileCheck2 className="h-4 w-4 shrink-0 text-accent" />
            <p className="truncate font-pixel text-sm font-semibold">{pack.title}</p>
          </div>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            Terms hash {shortHash(pack.terms_hash)}
          </p>
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
            bothAccepted
              ? "bg-accent/15 text-accent"
              : "bg-muted text-muted-foreground"
          }`}
        >
          {bothAccepted ? "Accepted" : "Pending acceptance"}
        </span>
      </div>

      <div className="space-y-3 p-4">
        <div className="grid gap-1.5 rounded-md border border-border bg-muted/20 p-3 text-xs text-muted-foreground">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em]">Agreement header</p>
          <p>
            <span className="text-foreground/90">Session:</span>{" "}
            <span className="font-mono">{pack.session_id}</span>
          </p>
          <p>
            <span className="text-foreground/90">Effective (UTC):</span>{" "}
            {new Date(pack.created_at).toISOString()}
          </p>
          <p>
            <span className="text-foreground/90">Governing law:</span> {GOVERNING_JURISDICTION}
          </p>
          <p className="font-mono text-[10px]">{versions.join(" · ")}</p>
        </div>

        <div className="rounded-md border border-border bg-muted/30 p-3">
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Fee</p>
          <p className="text-sm text-foreground/90">
            {(pack.budget_cents / 100).toLocaleString(undefined, { style: "currency", currency: "USD" })}
          </p>
        </div>

        {myAcceptance ? (
          <div className="space-y-3">
            <Section title="Scope" body={pack.scope} />
            <Section title="Acceptance criteria" body={pack.acceptance_criteria} />
            {!underMaster &&
              ACTIVE_CLAUSES.map((c) => (
                <DocumentAcknowledgement
                  key={c.id}
                  id={c.id}
                  title={c.title}
                  version={c.version}
                  body={c.body}
                  acknowledged
                  onAcknowledge={() => {}}
                />
              ))}
          </div>
        ) : (
          <>
            {underMaster && (
              <div className="rounded-md border border-accent/25 bg-accent/[0.06] p-3 text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">Already covered.</span> Confidentiality, IP assignment
                and liability come from your signed master agreement ({(pack as any).master_version}). This task order
                only adds the job specific scope and fee.
              </div>
            )}
            <p className="text-xs text-muted-foreground">
              Open each document and read to the end. {Object.keys(acks).length}/{documents.length} acknowledged.
            </p>
            {documents.map((d) => (
              <DocumentAcknowledgement
                key={d.id}
                id={d.id}
                title={d.title}
                version={d.version}
                body={d.body}
                acknowledged={!!acks[d.id]}
                onAcknowledge={toggleAck}
              />
            ))}
            {!underMaster && (
              <SignatureBlock
                role={myRole}
                value={signature}
                onChange={setSignature}
                expectedName={legalName || null}
                hash={pack.terms_hash}
              />
            )}
          </>
        )}

        <div className="space-y-2 pt-1">
          {acceptances.map((a) => (
            <div key={a.id} className="flex items-center gap-2 text-xs text-muted-foreground">
              <CheckCircle2 className="h-3.5 w-3.5 text-accent" />
              <span className="capitalize">{a.party_role}</span>
              <span>
                {a.signer_name ? `signed as "${a.signer_name}"` : "accepted"} {new Date(a.accepted_at).toLocaleString()}
              </span>
            </div>
          ))}
        </div>

        {myAcceptance ? (
          <div className="flex items-center gap-2 rounded-md border border-accent/30 bg-accent/10 px-3 py-2 text-sm text-accent">
            <ShieldCheck className="h-4 w-4" />
            You accepted these exact terms
          </div>
        ) : (
          <Button className="w-full" onClick={handleAccept} disabled={!canSign || acceptWorkPack.isPending}>
            {acceptWorkPack.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {underMaster ? "Accept task order" : "Sign and accept terms"}
          </Button>
        )}


        <Button variant="outline" className="w-full" onClick={handleDownload}>
          <Download className="mr-2 h-4 w-4" />
          Download signed agreement
        </Button>

        <p className="text-[11px] leading-5 text-muted-foreground">{LEGAL_DISCLAIMER}</p>
      </div>
    </div>
  );
}
