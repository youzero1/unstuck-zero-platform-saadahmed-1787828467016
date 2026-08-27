import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "@/lib/router-compat";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ArrowLeft, Clock, GraduationCap, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/contexts/AuthContext";
import { useAcceptHelpRequest, usePassHelpRequest } from "@/hooks/useHelpRequests";
import { useAcceptWorkPack, useCreateWorkPack, type WorkPack } from "@/hooks/useWorkPack";
import { useAcademyStatus } from "@/hooks/useAcademy";
import { useMyMasterAcceptance } from "@/hooks/useMasterAgreement";
import { termsHash } from "@/lib/trust";
import { MASTER_VERSION, masterAgreementText, masterClauseVersions } from "@/lib/legal/master";
import MasterAgreementGate from "@/components/legal/MasterAgreementGate";
import JobPayoutRail from "@/components/dev/JobPayoutRail";
import JobTermsSection from "@/components/dev/JobTermsSection";

import ReaderSurface from "@/components/reader/ReaderSurface";
import { CriteriaList, Prose, Section, StepList, briefValue, toLines } from "@/components/dev/JobBriefSections";
import type { DevTier, JobType } from "@/lib/pricing";
import { isVisibleToDev, secondsUntilVisible } from "@/lib/broadcast";

const TYPE_META: Record<string, { label: string; estimate: string; hours: number; jobType: JobType }> = {
  verify: { label: "Human Verify", estimate: "5-10 min", hours: 0.15, jobType: "verify" },
  tiny_fix: { label: "Tiny Fix", estimate: "10-20 min", hours: 0.3, jobType: "tiny_fix" },
  bug_fix: { label: "Bug Fix", estimate: "15-45 min", hours: 0.5, jobType: "bug" },
  bug: { label: "Bug Fix", estimate: "15-45 min", hours: 0.5, jobType: "bug" },
  feature_build: { label: "Feature Finish", estimate: "1-3 hr", hours: 2, jobType: "feature" },
  feature: { label: "Feature Finish", estimate: "1-3 hr", hours: 2, jobType: "feature" },
  sprint: { label: "Guided Sprint", estimate: "3-5 hr", hours: 4, jobType: "sprint" },
  architecture: { label: "Guided Sprint", estimate: "3-5 hr", hours: 4, jobType: "sprint" },
  app_store_deploy: { label: "App Store Deploy", estimate: "1-2 hr", hours: 1.5, jobType: "appstore" },
  appstore: { label: "App Store Deploy", estimate: "1-2 hr", hours: 1.5, jobType: "appstore" },
  security: { label: "Security Review", estimate: "2-4 hr", hours: 3, jobType: "security" },
};


const RICH_SELECT = `
  *,
  project:projects!help_requests_project_id_fkey(id, name, description, tech_stack),
  requester:profiles!help_requests_requester_id_fkey(id, full_name, avatar_url, rating, total_sessions)
`;

export default function DevJobView() {
  const { requestId } = useParams<{ requestId: string }>();
  const navigate = useNavigate();
  const { profile, user } = useAuth();
  const legalName = (profile as any)?.full_name || "";

  const [acks, setAcks] = useState<Record<string, string>>({});

  const [hash, setHash] = useState("");
  const [busy, setBusy] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

  const acceptRequest = useAcceptHelpRequest();
  const passRequest = usePassHelpRequest();
  const createWorkPack = useCreateWorkPack();
  const acceptWorkPack = useAcceptWorkPack();

  const { data: request, isLoading, error } = useQuery({
    queryKey: ["help-request", requestId],
    queryFn: async () => {
      const { data, error: e } = await supabase.from("help_requests").select(RICH_SELECT).eq("id", requestId).single();
      if (e) throw e;
      return data as any;
    },
    enabled: !!requestId,
  });

  const brief = request?.brief;
  const scope = useMemo(
    () =>
      briefValue(brief, ["scope", "summary", "goal", "objective", "clarified_request", "description"]) ||
      request?.prompt ||
      request?.description ||
      "",
    [brief, request],
  );
  const criteria = useMemo(
    () => briefValue(brief, ["acceptance_criteria", "acceptanceCriteria", "success_criteria", "done_when"]),
    [brief],
  );
  const context = useMemo(() => briefValue(brief, ["context", "codebase_context", "notes", "details"]), [brief]);
  const steps = useMemo(() => briefValue(brief, ["steps", "plan", "tasks"]), [brief]);

  const credits = request?.credits_offered ?? 0;
  const budgetCents = Math.round((credits / 10) * 100);
  const meta = TYPE_META[String(request?.request_type || "")] || TYPE_META["bug_fix"]!;
  const techStack: string[] = request?.tech_stack?.length
    ? request.tech_stack
    : request?.project?.tech_stack || [];

  const academy = useAcademyStatus();
  const jobType = meta.jobType;
  const tier: DevTier = ((profile as any)?.tier as DevTier) || "verified";
  const trained = academy.isTrainedFor(jobType);
  const missingTracks = academy.missingTracksFor(jobType);
  const payoutFlags = {
    trainingComplete: trained,
    ratingHigh: Number((profile as any)?.avg_rating ?? (profile as any)?.rating ?? 0) >= 4.8,
    sssCertified: academy.sssCertified,
  };


  // The developer's sign-once master agreement. Every job inherits its terms.
  const master = useMyMasterAcceptance("developer");
  const masterVersion = master.agreement?.version || MASTER_VERSION;

  const terms = useMemo(
    () => ({
      scope,
      budget_cents: budgetCents,
      acceptance_criteria: criteria || "Client confirms the described work runs as expected in their project.",
      clause_versions: masterClauseVersions(),
      master_version: masterVersion,
    }),
    [scope, budgetCents, criteria, masterVersion],
  );

  // Task order only. The NDA and IP terms live in the signed master agreement.
  const documents = useMemo(
    () => [
      { id: "scope", title: "Scope of work", version: "", body: terms.scope || "Not specified" },
      { id: "criteria", title: "Acceptance criteria", version: "", body: terms.acceptance_criteria },
    ],
    [terms],
  );

  useEffect(() => {
    if (!request) return;
    let alive = true;
    setHash("");
    termsHash(terms).then((h) => alive && setHash(h));
    return () => {
      alive = false;
    };
  }, [terms, request]);

  useEffect(() => {
    if (!request?.match_expires_at || request.status !== "matched") return;
    const update = () =>
      setSecondsLeft(Math.max(0, Math.floor((new Date(request.match_expires_at).getTime() - Date.now()) / 1000)));
    update();
    const iv = setInterval(update, 1000);
    return () => clearInterval(iv);
  }, [request?.match_expires_at, request?.status]);

  const canSign = master.signed && !!hash;
  const blockedReason = !master.signed
    ? "Sign your master agreement once to accept jobs"
    : !hash
      ? "Sealing terms…"
      : "";

  const viewMaster = () => {
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(
      `<pre style="white-space:pre-wrap;font-family:ui-monospace,monospace;padding:24px;line-height:1.6">${masterAgreementText(
        "developer",
        masterVersion,
      ).replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" })[c] as string)}</pre>`,
    );
    win.document.close();
  };


  const toggleAck = (id: string) =>
    setAcks((prev) => {
      const next = { ...prev };
      if (next[id]) delete next[id];
      else next[id] = new Date().toISOString();
      return next;
    });

  const handlePass = async () => {
    if (!request) return;
    try {
      await passRequest.mutateAsync(request.id);
      toast("Passed, sent to next developer");
    } catch (e: any) {
      toast.error(e?.message || "Failed to pass");
    }
    navigate("/dev-portal");
  };

  const handleAccept = async () => {
    if (!request) return;
    setBusy(true);
    try {
      await acceptRequest.mutateAsync(request.id);
    } catch (e: any) {
      setBusy(false);
      toast.error(e?.message || "Could not accept this request");
      return;
    }

    try {
      const pack: WorkPack = await createWorkPack.mutateAsync({
        sessionId: request.id,
        clientId: request.requester_id,
        title: request.project?.name ? `${request.project.name}, Task Order` : "Summon Session Task Order",
        scope: terms.scope,
        acceptanceCriteria: terms.acceptance_criteria,
        budgetCents: terms.budget_cents,
        masterAgreementId: master.agreement?.id ?? null,
        masterVersion,
      });
      await acceptWorkPack.mutateAsync({
        pack,
        evidence: {
          signerName: master.acceptance?.signer_name || legalName,
          acknowledgements: {
            ...acks,
            master_agreement: master.acceptance?.accepted_at || new Date().toISOString(),
          },
        },
      });
      toast.success("Job accepted, task order sealed under your master agreement");
    } catch (e: any) {
      toast.error(e?.message || "Job accepted, but the trust pack could not be sealed, open the session Trust tab.");
    }


    // Security reviews run the platform checklist in a dedicated reviewer workspace.
    if (String(request.request_type) === "security") {
      const { data: review } = await supabase
        .from("security_reviews")
        .update({ reviewer_id: profile?.['id'], status: "in_review", started_at: new Date().toISOString() })
        .eq("help_request_id", request.id)
        .select("id")
        .maybeSingle();
      setBusy(false);
      navigate((review as any)?.["id"] ? `/security-review/${(review as any)["id"]}` : `/session/${request.id}`);
      return;
    }

    setBusy(false);
    navigate(`/session/${request.id}`);
  };


  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-sm text-muted-foreground">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading job…
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="mx-auto max-w-lg p-10 text-center">
        <h1 className="font-pixel text-lg font-bold text-foreground">This job is no longer available</h1>
        <p className="mt-2 font-sans text-sm text-muted-foreground">
          It may have been claimed by another developer or cancelled by the client.
        </p>
        <Button className="mt-5 rounded-full" onClick={() => navigate("/dev-portal")}>
          Back to portal
        </Button>
      </div>
    );
  }

  // Ranked broadcasting: the job only opens to this dev when their wave is live.
  const waveOpen = user ? isVisibleToDev(request as any, user.id) : false;
  const waveWait = user ? secondsUntilVisible(request as any, user.id) : 0;

  const taken =
    !["pending", "matching", "matched", "open_queue"].includes(request.status) ||
    !waveOpen ||
    (secondsLeft !== null && secondsLeft <= 0 && request.status === "matched");


  const criteriaItems = toLines(criteria);
  const stepItems = toLines(steps);

  const actions = (
    <div className="space-y-2">
      <Button
        className="w-full rounded-full bg-accent py-6 font-pixel text-sm text-white hover:opacity-90"
        disabled={!canSign || busy || taken}
        onClick={handleAccept}
      >
        {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Accept job
      </Button>
      {!taken && blockedReason && !busy && (
        <p className="text-center font-sans text-xs text-muted-foreground">{blockedReason}</p>
      )}
      <Button variant="outline" className="w-full rounded-full" disabled={busy} onClick={handlePass}>
        <X className="mr-1.5 h-3.5 w-3.5" /> Pass on this job
      </Button>
    </div>
  );

  return (
    <div className="min-h-full w-full pb-40 lg:pb-10">
      {/* Header */}
      <div className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-3 px-4 py-3 md:px-8">
          <button
            onClick={() => navigate("/dev-portal")}
            className="flex items-center gap-1.5 font-sans text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Back to portal
          </button>
          <span className="hidden text-muted-foreground sm:inline">·</span>
          <span className="rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 font-sans text-xs font-semibold text-accent">
            {meta.label}
          </span>
          {request.status === "open_queue" && (
            <span className="rounded-full border border-border px-2.5 py-0.5 font-sans text-xs text-muted-foreground">
              Open queue
            </span>
          )}
          {secondsLeft !== null && secondsLeft > 0 && (
            <span className="ml-auto flex items-center gap-1.5 font-mono text-xs text-accent">
              <Clock className="h-3.5 w-3.5" /> {Math.floor(secondsLeft / 60)}:
              {String(secondsLeft % 60).padStart(2, "0")} left
            </span>
          )}
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto max-w-[1200px] px-4 py-8 md:px-8 md:py-10"
      >
        <h1 className="font-pixel text-2xl font-bold leading-tight text-foreground md:text-3xl">
          {request.project?.name || "Live help session"}
        </h1>
        <p className="mt-2 max-w-2xl font-sans text-[15px] leading-7 text-muted-foreground">
          {request.project?.description || "A builder needs a human developer in their session right now."}
        </p>

        {taken && (
          <div className="mt-6 rounded-xl border border-border bg-muted/30 p-4 font-sans text-sm text-muted-foreground">
            {waveWait > 0
              ? `This job is being offered to higher-ranked developers first. It opens to you in about ${Math.ceil(
                  waveWait / 60,
                )} min if no one takes it.`
              : "This job is no longer open for acceptance."}
          </div>
        )}


        {!taken && !academy.loading && !trained && (
          <div className="mt-6 flex flex-col gap-3 rounded-xl border border-accent/30 bg-accent/5 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <GraduationCap className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
              <p className="font-sans text-sm leading-6 text-foreground/85">
                You can still take this job. Finishing{" "}
                <span className="font-medium text-foreground">{missingTracks.join(", ")}</span> ranks you higher in
                matching for {meta.label.toLowerCase()} work and unlocks the trained payout multiplier.
              </p>
            </div>
            <Link
              to="/academy"
              className="shrink-0 rounded-full border border-accent/40 px-4 py-2 text-center font-pixel text-xs font-bold text-accent transition-colors hover:bg-accent/10"
            >
              Open the Academy
            </Link>
          </div>
        )}


        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
          {/* Left: the job */}
          <ReaderSurface contentClassName="space-y-5">
            {!brief && (
              <p className="rounded-lg border border-dashed border-border px-4 py-3 font-sans text-sm text-muted-foreground">
                No AI brief for this request, showing the client's raw description.
              </p>
            )}

            <Section title="Goal / scope">
              <Prose>{scope || "Not specified"}</Prose>
            </Section>

            {criteriaItems.length > 0 && (
              <Section title="Acceptance criteria">
                <CriteriaList items={criteriaItems} />
              </Section>
            )}

            {stepItems.length > 0 && (
              <Section title="Suggested steps">
                <StepList items={stepItems} />
              </Section>
            )}

            {context && (
              <Section title="Codebase context" muted>
                <Prose>{context}</Prose>
              </Section>
            )}

            {(request.prompt || request.description) && (
              <Section title="Client's own words" muted>
                <blockquote className="border-l-2 border-accent/40 pl-4">
                  <Prose>{request.prompt || request.description}</Prose>
                </blockquote>
              </Section>
            )}

            <MasterAgreementGate
              audience="developer"
              reason="One time only. Sign the SUMMON Developer Master Agreement and every job after this is a one tap task order."
            >
              <JobTermsSection
                documents={documents}
                acks={acks}
                onToggleAck={toggleAck}
                legalName={legalName}
                hash={hash}
                clientName={request.requester?.full_name || "Client"}
                sessionId={request.id}
                budgetUsd={budgetCents / 100}
                credits={credits}
                masterVersion={masterVersion}
                masterSignedAt={master.acceptance?.accepted_at ?? null}
                audience="developer"
                onViewMaster={viewMaster}
              />
            </MasterAgreementGate>

          </ReaderSurface>

          {/* Right: payout rail */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <JobPayoutRail
              credits={credits}
              estimate={meta.estimate}
              estimateHours={meta.hours}
              requester={request.requester}
              techStack={techStack}
              jobType={jobType}
              tier={tier}
              flags={payoutFlags}
            >

              <div className="hidden lg:block">{actions}</div>
            </JobPayoutRail>
          </aside>
        </div>
      </motion.div>

      {/* Mobile action bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 p-4 backdrop-blur lg:hidden">
        {actions}
      </div>
    </div>
  );
}
