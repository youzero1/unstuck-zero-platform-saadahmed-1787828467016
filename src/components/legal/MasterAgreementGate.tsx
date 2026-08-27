import { useMemo, useState } from "react";
import { Download, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import DocumentAcknowledgement from "@/components/trust/DocumentAcknowledgement";
import SignatureBlock, { signatureValid } from "@/components/trust/SignatureBlock";
import { useAuth } from "@/contexts/AuthContext";
import { useAcceptMasterAgreement, useMyMasterAcceptance } from "@/hooks/useMasterAgreement";
import {
  MASTER_INTRO,
  MASTER_TITLES,
  MASTER_VERSION,
  masterClausesFor,
  masterClauseVersions,
  type MasterAudience,
} from "@/lib/legal/master";
import { downloadLegalPack } from "@/lib/legal/legalPack";
import { LEGAL_DISCLAIMER } from "@/lib/legal/clauses";


interface MasterAgreementGateProps {
  audience: MasterAudience;
  /** Rendered once the master agreement is signed. */
  children: React.ReactNode;
  /** Optional line explaining why they are being asked now. */
  reason?: string;
  /** Name used on the exported copy, for example the organisation. */
  packLabel?: string | null;
  /** Shows a way to continue without signing yet. */
  onDefer?: () => void;
  /** Label for the defer action. */
  deferLabel?: string;
  /** Sentence explaining what still works before signing. */
  deferNote?: string;
}

/**
 * Sign-once wall. Renders the full master agreement the first time, then gets
 * out of the way forever, so each job only needs its task order.
 */
export default function MasterAgreementGate({
  audience,
  children,
  reason,
  packLabel,
  onDefer,
  deferLabel = "I am not ready to sign yet",
  deferNote,
}: MasterAgreementGateProps) {

  const { profile } = useAuth();
  const legalName = (profile as any)?.full_name || "";
  const { agreement, signed, loading } = useMyMasterAcceptance(audience);
  const accept = useAcceptMasterAgreement();
  const [acks, setAcks] = useState<Record<string, string>>({});
  const [signature, setSignature] = useState("");

  const documents = useMemo(
    () => masterClausesFor(audience).map((c) => ({ id: c.id, title: c.title, version: c.version, body: c.body })),
    [audience],
  );


  if (loading) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/20 p-5 font-sans text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Checking your agreement…
      </div>
    );
  }

  if (signed) return <>{children}</>;

  const done = documents.filter((d) => acks[d.id]).length;
  const allAcknowledged = done === documents.length;
  const canSign = allAcknowledged && signatureValid(signature, legalName || null);

  const toggleAck = (id: string) =>
    setAcks((prev) => {
      const next = { ...prev };
      if (next[id]) delete next[id];
      else next[id] = new Date().toISOString();
      return next;
    });

  const handleAccept = async () => {
    if (!agreement) {
      toast.error("The master agreement is not available right now, please retry.");
      return;
    }
    try {
      await accept.mutateAsync({
        audience,
        agreementId: agreement.id,
        version: agreement.version || MASTER_VERSION,
        signerName: signature,
        acknowledgements: acks,
      });
      toast.success("Master agreement signed. You will not be asked again.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not record your signature");
    }
  };

  const version = agreement?.version || MASTER_VERSION;

  return (
    <section className="rounded-xl border border-accent/30 bg-accent/[0.04] p-5 md:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-pixel text-sm font-bold text-foreground">
          {MASTER_TITLES[audience]} {version}
        </h3>
        <span className="flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 font-mono text-[11px] text-accent">
          <ShieldCheck className="h-3.5 w-3.5" /> Sign once
        </span>
      </div>

      <p className="mb-4 font-sans text-sm leading-6 text-foreground/85">{reason || MASTER_INTRO[audience]}</p>

      <div className="mb-4 rounded-lg border border-border bg-background/60 p-4">
        <p className="font-sans text-sm leading-6 text-foreground/85">
          Need someone else to look at this first? Download the full text and share it with whoever checks contracts on
          your side. Nothing is signed until you come back and type your name below.
        </p>
        <Button
          variant="outline"
          className="mt-3 rounded-full"
          onClick={() => downloadLegalPack(audience, version, packLabel ?? null)}
        >
          <Download className="mr-2 h-4 w-4" /> Download the full agreement
        </Button>
      </div>



      <div className="mb-3 flex items-center gap-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-accent transition-all"
            style={{ width: `${(done / documents.length) * 100}%` }}
          />
        </div>
        <span className="font-sans text-xs text-muted-foreground">
          {done} of {documents.length} reviewed
        </span>
      </div>

      <div className="space-y-2.5">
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
      </div>

      <div className="mt-4">
        <SignatureBlock
          role={audience === "developer" ? "Developer" : audience === "partner" ? "Partner admin" : "Client"}
          value={signature}
          onChange={setSignature}
          expectedName={legalName || null}
          hash=""
        />
      </div>

      <Button
        className="mt-4 w-full rounded-full bg-accent py-6 font-pixel text-sm text-white hover:opacity-90"
        disabled={!canSign || accept.isPending}
        onClick={handleAccept}
      >
        {accept.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Sign the master agreement
      </Button>
      {!canSign && (
        <p className="mt-2 text-center font-sans text-xs text-muted-foreground">
          {!allAcknowledged ? `Review all ${documents.length} sections to continue` : "Type your full legal name to sign"}
        </p>
      )}

      {onDefer && (
        <div className="mt-4 rounded-lg border border-border bg-background/60 p-4 text-center">
          <button type="button" onClick={onDefer} className="font-sans text-sm font-semibold text-accent underline-offset-4 hover:underline">
            {deferLabel}
          </button>
          <p className="mt-2 font-sans text-xs leading-5 text-muted-foreground">
            {deferNote || "You can keep setting things up in the meantime. Nothing goes live until this is signed."}
          </p>
        </div>
      )}



      <p className="mt-3 font-mono text-[10px] text-muted-foreground">{masterClauseVersions(audience).join(" · ")}</p>
      <p className="mt-2 font-sans text-[11px] leading-5 text-muted-foreground">{LEGAL_DISCLAIMER}</p>
    </section>
  );
}
