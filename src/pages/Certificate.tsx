import { Link, useNavigate, useParams } from "@/lib/router-compat";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarClock,
  Loader2,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePublicCertificate, certificateStatus } from "@/hooks/useSecurityReview";
import { SECURITY_DOMAINS, SEVERITY_LABELS, SEVERITY_ORDER, type Severity } from "@/lib/security/standard";

const STATUS_COPY: Record<string, { label: string; className: string }> = {
  current: { label: "Current", className: "border-accent/40 bg-accent/10 text-accent" },
  expiring: { label: "Expiring soon", className: "border-yellow-500/40 bg-yellow-500/10 text-yellow-500" },
  expired: { label: "Expired", className: "border-border bg-muted text-muted-foreground" },
  revoked: { label: "Revoked", className: "border-destructive/40 bg-destructive/10 text-destructive" },
};

const fmt = (value: string | null) =>
  value ? new Date(value).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }) : "-";

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="min-w-0">
    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
    <div className="mt-1 text-sm text-foreground">{children}</div>
  </div>
);

const Certificate = () => {
  const { publicId } = useParams<{ publicId: string }>();
  const navigate = useNavigate();
  const [input, setInput] = useState(publicId ?? "");
  const { data: cert, isLoading } = usePublicCertificate(publicId ?? null);

  useEffect(() => {
    if (publicId) setInput(publicId);
  }, [publicId]);

  const status = cert ? certificateStatus(cert) : null;
  const counts = (cert?.counts ?? {}) as Record<string, { total: number; resolved: number }>;
  const totalFindings = SEVERITY_ORDER.reduce((sum, s) => sum + (counts[s]?.total ?? 0), 0);
  const resolvedFindings = SEVERITY_ORDER.reduce((sum, s) => sum + (counts[s]?.resolved ?? 0), 0);

  return (
    <div className="min-h-screen bg-background px-6 py-10 text-foreground">
      <div className="mx-auto max-w-4xl">
        <Link to="/trust" className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" />
          Back to Trust
        </Link>

        <h1 className="font-pixel text-3xl text-foreground md:text-4xl">Human security review certificate</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          Issued when a vetted SUMMON reviewer completes the SUMMON Security Standard against a live
          application. Findings stay private; this record states what was examined, by whom, and when.
        </p>

        <form
          className="mt-6 flex flex-col gap-3 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            const id = input.trim().toUpperCase();
            if (id) navigate(`/certificate/${id}`);
          }}
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Certificate ID, e.g. K4M-7PQ-2XR"
            className="font-mono uppercase"
          />
          <Button type="submit" className="gap-2">
            <Search className="h-4 w-4" />
            Look up
          </Button>
        </form>

        {isLoading && (
          <div className="mt-10 flex items-center gap-3 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading certificate...
          </div>
        )}

        {!isLoading && publicId && !cert && (
          <div className="mt-10 flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-6">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
            <div>
              <p className="font-semibold text-foreground">No certificate with that ID</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Check the ID and try again. Certificates are only issued by SUMMON on completion of a
                human review.
              </p>
            </div>
          </div>
        )}

        {cert && status && (
          <div className="mt-10 space-y-6">
            <div className="rounded-lg border border-border bg-card p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-7 w-7 shrink-0 text-accent" />
                  <div>
                    <h2 className="font-pixel text-2xl text-foreground">{cert.app_name}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Reviewed against {cert.standard_version} · Certificate {cert.public_id}
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${STATUS_COPY[status ?? "current"]?.className}`}
                >
                  {STATUS_COPY[status ?? "current"]?.label}
                </span>
              </div>

              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <Field label="Reviewed on">{fmt(cert.issued_at)}</Field>
                <Field label="Valid until">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarClock className="h-3.5 w-3.5 text-muted-foreground" />
                    {fmt(cert.valid_until)}
                  </span>
                </Field>
                <Field label="Reviewer">
                  <span className="inline-flex items-center gap-1.5">
                    <UserCheck className="h-3.5 w-3.5 text-accent" />
                    {cert.reviewer_name}
                    {cert.reviewer_tier ? ` · ${cert.reviewer_tier}` : ""}
                  </span>
                </Field>
                <Field label="Coverage">
                  {cert.coverage_pct}% ({cert.controls_examined} of {cert.controls_total} controls)
                </Field>
              </div>
            </div>

            <div className="rounded-lg border border-border bg-card p-6">
              <h3 className="font-pixel text-xl text-foreground">Findings at time of review</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Counts only. The details, reproduction steps, and fixes are shared privately with the
                app owner and never published here.
              </p>
              <div className="mt-5 grid gap-3 sm:grid-cols-5">
                {SEVERITY_ORDER.map((severity: Severity) => {
                  const c = counts[severity] ?? { total: 0, resolved: 0 };
                  return (
                    <div key={severity} className="rounded-md border border-border bg-background p-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                        {SEVERITY_LABELS[severity]}
                      </p>
                      <p className="mt-2 font-pixel text-2xl text-foreground">{c.total}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{c.resolved} resolved</p>
                    </div>
                  );
                })}
              </div>
              <p className="mt-4 text-sm text-muted-foreground">
                {resolvedFindings} of {totalFindings} findings resolved at issuance.
              </p>
            </div>

            <div className="rounded-lg border border-border bg-card p-6">
              <h3 className="font-pixel text-xl text-foreground">Domains examined</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {SECURITY_DOMAINS.map((domain) => {
                  const covered = (cert.domains ?? []).includes(domain.id);
                  return (
                    <span
                      key={domain.id}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs ${
                        covered
                          ? "border-accent/40 bg-accent/10 text-accent"
                          : "border-border bg-muted text-muted-foreground"
                      }`}
                    >
                      {covered && <BadgeCheck className="h-3.5 w-3.5" />}
                      {domain.title}
                    </span>
                  );
                })}
              </div>
              {cert.out_of_scope && (
                <div className="mt-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Explicitly out of scope
                  </p>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{cert.out_of_scope}</p>
                </div>
              )}
            </div>

            <div className="rounded-lg border border-border bg-card p-6">
              <h3 className="font-pixel text-xl text-foreground">Verification</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                This root hash commits to the exact checklist results and finding record behind the
                certificate. It cannot be edited or backdated without breaking.
              </p>
              <p className="mt-3 break-all font-mono text-xs text-foreground/90">{cert.root_hash}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link to={`/verify/${cert.public_id}`}>
                  <Button variant="outline" size="sm">Check the session work record</Button>
                </Link>
                {cert.supersedes_public_id && (
                  <Link to={`/certificate/${cert.supersedes_public_id}`}>
                    <Button variant="ghost" size="sm">View previous review</Button>
                  </Link>
                )}
              </div>
            </div>

            <p className="text-xs leading-5 text-muted-foreground">
              A security review is a point-in-time assessment of the application as it existed on{" "}
              {fmt(cert.issued_at)}. It is not a guarantee of security, a certification, or a
              regulatory compliance attestation.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Certificate;
