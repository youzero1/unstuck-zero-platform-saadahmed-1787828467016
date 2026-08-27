import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Bug, Sparkles, Palette, Zap, Plug, Building2, Rocket, HelpCircle, ChevronRight, MessageSquare, Bell, ArrowLeft, ShieldCheck, Eye, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import PixelMascot from "./PixelMascot";
import { PixelLightning, PixelParty, PixelPhone, PixelStar } from "./PixelIcons";
import AppStoreLaunchKit, { type AppStoreMetadata } from "./AppStoreLaunchKit";
import StoreReadinessCheck, { type ReadinessReport } from "./StoreReadinessCheck";
import { trackEvent } from "@/lib/analytics";
import { useAuth } from "@/contexts/AuthContext";
import { useCreateHelpRequest } from "@/hooks/useHelpRequests";
import { useFavoriteDevs } from "@/hooks/useFavoriteDevs";
import { supabase } from "@/lib/supabaseClient";
import { clarifyBrief } from "@/lib/clarifyBrief.functions";
import { matchDeveloper } from "@/lib/matchDeveloper.functions";
import { cancelRequest } from "@/lib/cancelRequest.functions";
import { getPrice, formatTokens, formatTokensShort, formatTimeRange, JOB_OWNS, type JobType, JOB_PRICES } from "@/lib/pricing";
import { STANDARD_VERSION, DEFAULT_VALIDITY_DAYS } from "@/lib/security/standard";
import { triage, type TriageResult } from "@/lib/triage";


const requestTypes = [
  { value: "verify", label: "Human Verify", icon: Eye, desc: "A human checks your app and tells you in plain English if it is safe to launch" },
  { value: "tiny_fix", label: "Tiny Fix", icon: Wrench, desc: "One obvious thing, one file" },
  { value: "bug", label: "Bug Fix", icon: Bug, desc: "One bounded issue, fixed and verified" },
  { value: "feature", label: "Feature Finish", icon: Sparkles, desc: "AI drafted it, a human makes it work" },
  { value: "sprint", label: "Guided Sprint", icon: Building2, desc: "A human owns an outcome across files, with you" },
  { value: "security", label: "Security Review", icon: ShieldCheck, desc: "SUMMON Security Standard review, with a certificate" },
  { value: "appstore", label: "App Store Deploy", icon: Rocket, desc: "Ship to iOS & Android", premium: true },
] as const;


type RequestType = typeof requestTypes[number]["value"];
type Step = "triage" | "type" | "preferred" | "details" | "clarify" | "brief" | "appstore-prep" | "readiness" | "matching" | "matched" | "queued";

export interface AIQuestion { id: string; question: string; why?: string; examples?: string[] }
export interface DevBrief {
  title?: string;
  plainSummary?: string;
  problem?: string;
  suspectedCause?: string;
  relevantFiles?: string[];
  steps?: string[];
  acceptanceCriteria?: string[];
  assumptions?: string[];
  estimatedMinutes?: number;
  techStack?: string[];
}

// Map request types to job types for pricing
const REQUEST_TO_JOB: Record<string, JobType> = {
  verify: 'verify',
  tiny_fix: 'tiny_fix',
  bug: 'bug',
  feature: 'feature',
  sprint: 'sprint',
  architecture: 'sprint', // legacy
  appstore: 'appstore',
  security: 'security',
};

interface Props {
  onClose: () => void;
  projectId: string | null;
  onOpenChat?: (helpRequestId: string) => void;
}

export default function SummonModal({ onClose, projectId, onOpenChat }: Props) {
  const [step, setStep] = useState<Step>("triage");
  const [triageResult, setTriageResult] = useState<TriageResult | null>(null);
  const [selectedType, setSelectedType] = useState<RequestType | null>(null);
  const [description, setDescription] = useState("");
  const [queuePosition, setQueuePosition] = useState<number>(1);
  const [helpRequestId, setHelpRequestId] = useState<string | null>(null);
  const [preferredDevId, setPreferredDevId] = useState<string | null>(null);
  const [preferredDevName, setPreferredDevName] = useState<string | null>(null);
  const [appStoreMetadata, setAppStoreMetadata] = useState<AppStoreMetadata | null>(null);
  const [readinessReport, setReadinessReport] = useState<ReadinessReport | null>(null);
  const [projectHtml, setProjectHtml] = useState<string>("");
  const [aiQuestions, setAiQuestions] = useState<AIQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [brief, setBrief] = useState<DevBrief | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const { user } = useAuth();
  const createHelpRequest = useCreateHelpRequest();
  const { data: favorites } = useFavoriteDevs();
  const subscriptionRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  // Fetch project HTML for readiness check
  useEffect(() => {
    if (selectedType === "appstore" && projectId && !projectHtml) {
      supabase
        .from("projects")
        .select("preview_url, name, description")
        .eq("id", projectId)
        .single()
        .then(({ data }) => {
          if (data?.preview_url) {
            try {
              // preview_url is base64-encoded HTML
              const decoded = atob(data.preview_url.replace(/^data:[^,]+,/, ""));
              setProjectHtml(decoded);
            } catch {
              setProjectHtml(data.preview_url);
            }
          }
        });
    }
  }, [selectedType, projectId]);

  // Subscribe to realtime updates when queued
  useEffect(() => {
    if (step === "queued" && helpRequestId) {
      const channel = supabase
        .channel(`help-request-${helpRequestId}`)
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "help_requests",
            filter: `id=eq.${helpRequestId}`,
          },
          (payload) => {
            if (payload.new["status"] === "matched") {
              setStep("matched");
            }
          }
        )
        .subscribe();

      subscriptionRef.current = channel;

      return () => {
        supabase.removeChannel(channel);
      };
    }
    return undefined;
  }, [step, helpRequestId]);

  // Cleanup subscription on unmount
  useEffect(() => {
    return () => {
      if (subscriptionRef.current) {
        supabase.removeChannel(subscriptionRef.current);
      }
    };
  }, []);

  const handleSelectType = (type: RequestType) => {
    setSelectedType(type);
    if (favorites && favorites.length > 0 && type !== "appstore") {
      setStep("preferred");
    } else {
      setStep("details");
    }
  };

  // Step 1: SUMMON AI reads the request against the codebase and either asks
  // plain-English follow-ups or writes the developer brief.
  const runClarify = async (round: number, currentAnswers: Record<string, string>) => {
    if (!selectedType) return;
    setAnalyzing(true);
    setStep("clarify");
    try {
      const data = await clarifyBrief({
        data: {
          description,
          requestType: selectedType,
          projectId: projectId || null,
          round,
          answers: aiQuestions.map((q) => ({ question: q.question, answer: currentAnswers[q.id] || "" })),
        },
      });
      if (data?.needsInfo && round === 0 && Array.isArray(data.questions) && data.questions.length) {
        setAiQuestions(data.questions.slice(0, 3));
        setStep("clarify");
      } else {
        setBrief(data?.brief || null);
        setStep("brief");
      }
    } catch {
      // Never block a summon on the AI, fall back to the raw description.
      setBrief({ title: "Developer brief", plainSummary: description, problem: description });
      setStep("brief");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedType) return;

    // For appstore type, go to prep step first
    if (selectedType === "appstore" && step === "details") {
      setStep("appstore-prep");
      return;
    }

    if (step === "details") {
      // Verify is a read, not a build, no clarifying round, summon straight away.
      if (selectedType === "verify") {
        await performSummon();
        return;
      }
      await runClarify(0, {});
      return;
    }

    await performSummon();
  };

  const performSummon = async () => {
    if (!selectedType) return;
    setStep("matching");

    const isAppStore = selectedType === "appstore";
    const jobType = REQUEST_TO_JOB[selectedType] || 'bug';
    const creditsToCharge = getPrice(jobType);
    const briefText = brief
      ? `\n\n---SUMMON BRIEF---\n${[
          brief.title && `Title: ${brief.title}`,
          brief.plainSummary && `Summary: ${brief.plainSummary}`,
          brief.problem && `Problem: ${brief.problem}`,
          brief.suspectedCause && `Suspected cause: ${brief.suspectedCause}`,
          brief.relevantFiles?.length && `Files: ${brief.relevantFiles.join(", ")}`,
          brief.steps?.length && `Steps:\n- ${brief.steps.join("\n- ")}`,
          brief.acceptanceCriteria?.length && `Done when:\n- ${brief.acceptanceCriteria.join("\n- ")}`,
          brief.assumptions?.length && `Assumptions:\n- ${brief.assumptions.join("\n- ")}`,
        ].filter(Boolean).join("\n")}`
      : "";
    const descriptionPayload = isAppStore && appStoreMetadata
      ? `[APPSTORE] ${description}\n\n---LAUNCH_KIT_METADATA---\n${JSON.stringify(appStoreMetadata)}\n\n---READINESS_REPORT---\n${JSON.stringify(readinessReport)}`
      : `[${selectedType.toUpperCase()}] ${description}${briefText}`.trim();

    try {
      const helpRequest = await createHelpRequest.mutateAsync({
        ...(projectId ? { project_id: projectId } : {}),
        description: descriptionPayload,
        credits_offered: creditsToCharge,
        request_type: selectedType,
        brief: brief ? { ...brief, userAnswers: answers } : null,
        ...(brief?.techStack ? { tech_stack: brief.techStack } : {}),
      });

      setHelpRequestId(helpRequest.id);

      // A security review runs the versioned platform standard, so it gets its own record.
      if (selectedType === "security" && user) {
        await supabase.from("security_reviews").insert({
          session_id: helpRequest.id,
          help_request_id: helpRequest.id,
          project_id: projectId || null,
          client_id: user.id,
          app_name: brief?.title || description.slice(0, 80) || "Untitled app",
          standard_version: STANDARD_VERSION,
          validity_days: DEFAULT_VALIDITY_DAYS,
          scope: { description, brief: brief ?? null },
          status: "requested",
        });
      }


      // Call match-developer edge function
      const data = await matchDeveloper({
        data: {
          requestType: selectedType,
          projectId: projectId || null,
          description,
          helpRequestId: helpRequest.id,
          preferredDeveloperId: preferredDevId || undefined,
        },
      });

      trackEvent('summon_dev_requested', { request_type: selectedType });
      if (data.matched) {
        trackEvent('dev_matched');
        setStep("matched");
      } else {
        setQueuePosition(data.queuePosition || 1);
        setStep("queued");
      }
    } catch (err: any) {
      toast.error(err?.message ? `Failed to create request: ${err.message}` : "Failed to create request");
      setStep(brief ? "brief" : "details");
    }
  };

  const handleCancel = async () => {
    if (!helpRequestId) {
      onClose();
      return;
    }

    try {
      await cancelRequest({ data: { helpRequestId } });
      toast("Request cancelled");
    } catch {
      toast.error("Failed to cancel");
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/30 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        className="editorial-card w-full max-w-md md:mx-4 rounded-t-2xl md:rounded-2xl relative overflow-hidden"
      >
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-3 right-3 h-8 w-8 z-10"
          onClick={onClose}
        >
          <X className="w-4 h-4" />
        </Button>

        <AnimatePresence mode="wait">
          {/* Step 0: Describe the problem, SUMMON picks the rung */}
          {step === "triage" && (
            <motion.div
              key="triage"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-6"
            >
              <div className="flex items-center gap-3 mb-4">
                <PixelMascot size="sm" mood={triageResult ? "waving" : "thinking"} />
                <div>
                  <h3 className="font-pixel text-lg font-bold text-foreground">What's going wrong?</h3>
                  <p className="text-muted-foreground text-xs">
                    Say it however you'd say it out loud. We'll pick the right kind of help.
                  </p>
                </div>
              </div>

              <Textarea
                value={description}
                onChange={(e) => { setDescription(e.target.value); if (triageResult) setTriageResult(null); }}
                placeholder="E.g. People sign up but never get the confirmation email, and I don't know if it's my fault or the app's."
                className="rounded-xl min-h-[120px] text-sm resize-none"
                autoFocus
              />

              {!triageResult && (
                <>
                  <Button
                    onClick={() => setTriageResult(triage(description))}
                    disabled={description.trim().length < 8}
                    className="w-full rounded-full bg-accent text-accent-foreground hover:opacity-90 font-medium mt-4"
                  >
                    <PixelLightning size={12} white /> Find the right help
                  </Button>
                  <button
                    onClick={() => setStep("type")}
                    className="w-full text-center text-[11px] text-muted-foreground hover:text-foreground mt-3"
                  >
                    I already know what I need, show all options
                  </button>
                </>
              )}

              {triageResult && (() => {
                const rec = requestTypes.find((r) => REQUEST_TO_JOB[r.value] === triageResult.type) ?? requestTypes[0];
                const alt = requestTypes.find((r) => REQUEST_TO_JOB[r.value] === triageResult.alternative);
                const RecIcon = rec.icon;
                return (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4">
                    <div className="rounded-xl border border-accent bg-accent/10 p-4">
                      <div className="text-[10px] uppercase tracking-wider text-accent/80 font-mono mb-2">
                        {triageResult.confidence >= 0.6 ? "This is your rung" : "Best guess, you can override"}
                      </div>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="flex items-center gap-2 text-foreground font-medium text-sm">
                          <RecIcon className="w-4 h-4 text-accent shrink-0" />
                          {rec.label}
                        </span>
                        <span className="font-pixel text-base font-bold text-accent shrink-0">
                          {formatTokensShort(getPrice(triageResult.type))}
                        </span>
                      </div>
                      <p className="text-[11px] leading-4 text-muted-foreground mt-2">{triageResult.reason}</p>
                      <p className="text-[10px] text-muted-foreground/70 mt-2">
                        {formatTimeRange(triageResult.type)} · scope locked to what you wrote above
                      </p>
                    </div>

                    <Button
                      onClick={() => handleSelectType(rec.value)}
                      className="w-full rounded-full bg-accent text-accent-foreground hover:opacity-90 font-medium mt-3"
                    >
                      <PixelLightning size={12} white /> Continue with {rec.label}
                    </Button>

                    <div className="flex items-center justify-between gap-3 mt-3">
                      {alt && alt.value !== rec.value ? (
                        <button
                          onClick={() => handleSelectType(alt.value)}
                          className="text-[11px] text-muted-foreground hover:text-foreground underline underline-offset-2"
                        >
                          Not quite, use {alt.label} instead
                        </button>
                      ) : <span />}
                      <button
                        onClick={() => setStep("type")}
                        className="text-[11px] text-muted-foreground hover:text-foreground"
                      >
                        See all options
                      </button>
                    </div>
                  </motion.div>
                );
              })()}
            </motion.div>
          )}

          {/* Step 1: Pick request type */}
          {step === "type" && (
            <motion.div
              key="type"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-6"
            >
              <button
                onClick={() => setStep("triage")}
                className="text-xs text-muted-foreground hover:text-foreground mb-3 flex items-center gap-1"
              >
                <ArrowLeft className="w-3 h-3" /> Back
              </button>
              <div className="flex items-center gap-3 mb-4">
                <PixelMascot size="sm" mood="waving" />
                <div>
                  <h3 className="font-pixel text-lg font-bold text-foreground">Summon a Human</h3>
                  <p className="text-muted-foreground text-xs">Flat price. You see it before you press it.</p>
                </div>
              </div>

              <div className="mb-4 rounded-xl border border-border bg-muted/20 px-3 py-2.5 font-mono text-[11px] leading-5 text-muted-foreground">
                <div><span className="text-accent font-bold">90 tokens</span> a human looked at it</div>
                <div><span className="text-accent font-bold">990 tokens</span> a human fixed a bounded thing</div>
                <div><span className="text-accent font-bold">2,990+ tokens</span> a human owns an outcome</div>
              </div>



              <div className="flex flex-col gap-2 max-h-[52vh] overflow-y-auto pr-0.5">
                {requestTypes.map((type) => {
                  const isPremium = "premium" in type && type.premium;
                  const jobType = REQUEST_TO_JOB[type.value] || "bug";
                  const isRecommended = triageResult?.type === jobType;
                  return (
                    <button
                      key={type.value}
                      onClick={() => handleSelectType(type.value)}
                      className={`flex items-start gap-3 p-3 rounded-xl border transition-all text-left w-full ${
                        isRecommended
                          ? "border-accent bg-accent/10 hover:bg-accent/15"
                          : isPremium
                            ? "border-amber-400/50 bg-amber-400/5 hover:bg-amber-400/10 hover:border-amber-400"
                            : "border-border hover:border-accent/50 hover:bg-accent/5"
                      }`}
                    >
                      {isPremium ? (
                        <span className="mt-0.5 shrink-0"><PixelPhone size={16} /></span>
                      ) : (
                        <type.icon className="w-4 h-4 mt-0.5 shrink-0 text-accent" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className={`text-sm font-medium leading-tight ${isPremium ? "text-amber-600 dark:text-amber-400" : "text-foreground"}`}>
                            {type.label}
                            {isRecommended && <span className="ml-1.5 text-[9px] font-bold px-1 py-0.5 rounded-[0.25rem] bg-accent/20 text-accent align-middle">SUGGESTED</span>}
                            {isPremium && <span className="ml-1 text-[9px] font-bold px-1 py-0.5 rounded-[0.25rem] bg-amber-400/20 text-amber-600 dark:text-amber-400 align-middle">PRO</span>}
                          </span>
                          <span className={`font-pixel text-sm font-bold shrink-0 ${isPremium ? "text-amber-500" : "text-accent"}`}>
                            {formatTokensShort(getPrice(jobType))}
                          </span>

                        </div>
                        <span className="text-[11px] text-muted-foreground leading-tight block mt-0.5">
                          {JOB_OWNS[jobType]}
                        </span>
                        <span className="text-[10px] text-muted-foreground/70 leading-tight block mt-1">
                          {formatTimeRange(jobType)}
                          {isPremium && " · store fees not included"}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <p className="mt-3 text-[10px] leading-4 text-muted-foreground/80">
                Scope is locked to what you describe. If the acceptance criteria don't pass, you aren't charged.
              </p>

            </motion.div>
          )}

          {/* Step 1b: Preferred Developer */}
          {step === "preferred" && (
            <motion.div
              key="preferred"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-6"
            >
              <button
                onClick={() => setStep("type")}
                className="text-xs text-muted-foreground hover:text-foreground mb-3 flex items-center gap-1"
              >
                ← Back
              </button>
              <h3 className="font-pixel text-lg font-bold text-foreground mb-1">Choose a Developer</h3>
              <p className="text-muted-foreground text-xs mb-4">Request a favorite dev or match with anyone.</p>

              <div className="space-y-2 mb-4 max-h-[40vh] overflow-y-auto">
                {(favorites || []).map((fav: any) => {
                  const dev = fav.developer;
                  if (!dev) return null;
                  return (
                    <button
                      key={dev.id}
                      onClick={() => {
                        setPreferredDevId(dev.id);
                        setPreferredDevName(dev.full_name || "Developer");
                        setStep("details");
                      }}
                      className="w-full flex items-center gap-3 p-3 rounded-xl border border-border hover:border-accent/50 hover:bg-accent/5 transition-all text-left"
                    >
                      <div className="relative">
                        <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center overflow-hidden">
                          {dev.avatar_url ? (
                            <img src={dev.avatar_url} alt={dev.display_name || "Developer avatar"} className="w-full h-full object-cover" />
                          ) : (
                            <span className="font-pixel text-accent text-xs font-bold">
                              {(dev.full_name || "??").split(" ").map((n: string) => n[0]).join("")}
                            </span>
                          )}
                        </div>
                        <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-card ${dev.is_online ? "bg-emerald-500" : "bg-muted-foreground/40"}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-sm font-medium text-foreground block truncate">{dev.full_name || "Developer"}</span>
                        <span className="text-xs text-muted-foreground">{fav.sessions_together} sessions · {dev.is_online ? "Online now" : "Offline"}</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </button>
                  );
                })}
              </div>

              <Button
                variant="outline"
                className="w-full rounded-full border-accent text-accent"
                onClick={() => { setPreferredDevId(null); setPreferredDevName(null); setStep("details"); }}
              >
                Match me with anyone
              </Button>
            </motion.div>
          )}

          {/* Step 2: Describe the issue */}
          {step === "details" && (
            <motion.div
              key="details"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-6"
            >
              <button
                onClick={() => setStep(triageResult ? "triage" : "type")}
                className="text-xs text-muted-foreground hover:text-foreground mb-3 flex items-center gap-1"
              >
                <ArrowLeft className="w-3 h-3" /> Back
              </button>

              <div className="flex items-center gap-2 mb-4">
                {(() => {
                  const t = requestTypes.find(r => r.value === selectedType);
                  return t ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-accent/10 text-accent text-xs font-medium">
                      <t.icon className="w-3 h-3" /> {t.label}
                    </span>
                  ) : null;
                })()}
              </div>

              {preferredDevName && (
                <div className="text-xs text-accent bg-accent/10 rounded-lg px-3 py-2 mb-2 flex items-center gap-1.5">
                  <PixelLightning size={10} />
                  Requesting <span className="font-bold">{preferredDevName}</span>
                </div>
              )}
              <h3 className="font-pixel text-lg font-bold text-foreground mb-1">Describe what you need</h3>
              <p className="text-muted-foreground text-xs mb-2">Be specific, helps us find the right dev faster.</p>
              {selectedType === "appstore" && (
                <div className="text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg p-2.5 mb-2">
                  <span className="inline-block mr-1"><PixelStar size={10} /></span>
                  A developer will wrap your app for iOS/Android, generate your launch kit, and help submit to the App Store.
                  <span className="block mt-1 font-medium">Premium service · 500 credits</span>
                </div>
              )}

              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="E.g. My login form isn't validating emails correctly, need help debugging the auth flow..."
                className="rounded-xl min-h-[100px] mb-4 text-sm resize-none"
                autoFocus
              />

              <Button
                onClick={handleSubmit}
                disabled={!description.trim()}
                className="w-full rounded-full bg-accent text-accent-foreground hover:opacity-90 font-medium"
              >
                <PixelLightning size={12} white /> Continue · SUMMON reads your app
              </Button>
              <p className="text-[11px] text-muted-foreground text-center mt-3">
                SUMMON checks your request against your code and writes the dev brief for you. Nothing is charged yet.
              </p>
            </motion.div>
          )}

          {/* Step 2a: SUMMON AI clarifies the request */}
          {step === "clarify" && (
            <motion.div
              key="clarify"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-6"
            >
              <div className="flex items-center gap-3 mb-4">
                <PixelMascot size="sm" mood={analyzing ? "thinking" : "waving"} />
                <div>
                  <h3 className="font-pixel text-lg font-bold text-foreground">
                    {analyzing ? "Reading your app…" : "Two quick questions"}
                  </h3>
                  <p className="text-muted-foreground text-xs">
                    {analyzing
                      ? "Checking your request against your code so the dev starts ready."
                      : "Plain English only, no tech knowledge needed."}
                  </p>
                </div>
              </div>

              {analyzing && (
                <div className="space-y-2">
                  {["Opening your project files", "Matching your words to the code", "Drafting the developer brief"].map((s, i) => (
                    <div key={s} className="flex items-center gap-2 text-xs text-muted-foreground animate-pulse" style={{ animationDelay: `${i * 200}ms` }}>
                      <span className="w-1.5 h-1.5 rounded-full bg-accent" /> {s}
                    </div>
                  ))}
                </div>
              )}

              {!analyzing && (
                <>
                  <div className="space-y-4 max-h-[45vh] overflow-y-auto pr-1">
                    {aiQuestions.map((q) => (
                      <div key={q.id}>
                        <label className="text-sm font-medium text-foreground block mb-1">{q.question}</label>
                        {q.why && <p className="text-[11px] text-muted-foreground mb-1.5">{q.why}</p>}
                        <Textarea
                          value={answers[q.id] || ""}
                          onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                          placeholder={q.examples?.[0] ? `e.g. ${q.examples[0]}` : "Your answer…"}
                          className="rounded-xl min-h-[64px] text-sm resize-none"
                        />
                      </div>
                    ))}
                  </div>

                  <Button
                    onClick={() => runClarify(1, answers)}
                    className="w-full rounded-full bg-accent text-accent-foreground hover:opacity-90 font-medium mt-4"
                  >
                    Build my brief
                  </Button>
                  <button
                    onClick={() => runClarify(1, {})}
                    className="w-full text-[11px] text-muted-foreground hover:text-foreground mt-2"
                  >
                    I'm not sure, let SUMMON figure it out
                  </button>
                </>
              )}
            </motion.div>
          )}

          {/* Step 2c: Review the developer brief */}
          {step === "brief" && brief && (
            <motion.div
              key="brief"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-6"
            >
              <button
                onClick={() => setStep("details")}
                className="text-xs text-muted-foreground hover:text-foreground mb-3 flex items-center gap-1"
              >
                <ArrowLeft className="w-3 h-3" /> Back
              </button>
              <h3 className="font-pixel text-lg font-bold text-foreground mb-1">{brief.title || "Your developer brief"}</h3>
              <p className="text-muted-foreground text-xs mb-3">
                This is what the developer sees. Read the first line, if that's right, you're good.
              </p>

              <div className="max-h-[45vh] overflow-y-auto space-y-3 pr-1">
                {brief.plainSummary && (
                  <div className="rounded-xl border border-accent/40 bg-accent/5 p-3">
                    <span className="text-[10px] uppercase tracking-wide text-accent font-bold">In your words</span>
                    <p className="text-sm text-foreground mt-1">{brief.plainSummary}</p>
                  </div>
                )}
                {brief.acceptanceCriteria?.length ? (
                  <div>
                    <span className="text-[10px] uppercase tracking-wide text-muted-foreground font-bold">Done when</span>
                    <ul className="mt-1 space-y-1">
                      {brief.acceptanceCriteria.map((c, i) => (
                        <li key={i} className="text-xs text-foreground flex gap-2"><span className="text-accent">·</span>{c}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {brief.steps?.length ? (
                  <div>
                    <span className="text-[10px] uppercase tracking-wide text-muted-foreground font-bold">Technical plan for the dev</span>
                    <ul className="mt-1 space-y-1">
                      {brief.steps.map((s, i) => (
                        <li key={i} className="text-xs text-muted-foreground flex gap-2"><span className="text-accent">{i + 1}.</span>{s}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {brief.relevantFiles?.length ? (
                  <div>
                    <span className="text-[10px] uppercase tracking-wide text-muted-foreground font-bold">Files involved</span>
                    <p className="text-[11px] text-muted-foreground mt-1 font-mono break-all">{brief.relevantFiles.join("  ·  ")}</p>
                  </div>
                ) : null}
                {brief.assumptions?.length ? (
                  <div>
                    <span className="text-[10px] uppercase tracking-wide text-muted-foreground font-bold">Assumptions</span>
                    <ul className="mt-1 space-y-1">
                      {brief.assumptions.map((s, i) => (
                        <li key={i} className="text-xs text-muted-foreground flex gap-2"><span className="text-accent">·</span>{s}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>

              <Button
                onClick={performSummon}
                className="w-full rounded-full bg-accent text-accent-foreground hover:opacity-90 font-medium mt-4"
              >
                <PixelLightning size={12} white /> Summon Now · {formatTokens(getPrice(REQUEST_TO_JOB[selectedType!] || 'bug'))}
              </Button>
              <p className="text-[11px] text-muted-foreground text-center mt-3">
                Every step is logged to a tamper-proof work record. You own all IP produced.
              </p>
            </motion.div>
          )}

          {/* Step 2b: App Store Prep */}
          {step === "appstore-prep" && (
            <motion.div
              key="appstore-prep"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-6"
            >
              <button
                onClick={() => setStep("details")}
                className="text-xs text-muted-foreground hover:text-foreground mb-3 flex items-center gap-1"
              >
                ← Back
              </button>
              <h3 className="font-pixel text-lg font-bold text-foreground mb-1">App Store Prep</h3>
              <p className="text-muted-foreground text-xs mb-4">Fill in your app details, your developer gets this as a launch kit.</p>
              <div className="max-h-[50vh] overflow-y-auto mb-4">
                <AppStoreLaunchKit
                  projectName="My App"
                  onChange={(metadata) => setAppStoreMetadata(metadata)}
                />
              </div>
              <Button
                onClick={() => setStep("readiness")}
                className="w-full rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:opacity-90 font-medium"
              >
                Next: Store Readiness Check →
              </Button>
            </motion.div>
          )}

          {/* Step 2c: Store Readiness Check */}
          {step === "readiness" && (
            <motion.div
              key="readiness"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-6"
            >
              <button
                onClick={() => setStep("appstore-prep")}
                className="text-xs text-muted-foreground hover:text-foreground mb-3 flex items-center gap-1"
              >
                ← Back
              </button>
              <h3 className="font-pixel text-lg font-bold text-foreground mb-1">Store Readiness</h3>
              <p className="text-muted-foreground text-xs mb-4">Automated check of your app against store requirements.</p>
              <div className="max-h-[50vh] overflow-y-auto mb-4">
                {projectHtml ? (
                  <StoreReadinessCheck
                    htmlCode={projectHtml}
                    onFixIt={(prompt) => {
                      toast.info("Fix prompt copied! Paste it in the AI Builder.", { description: prompt.slice(0, 80) + "..." });
                      navigator.clipboard?.writeText(prompt);
                    }}
                    onComplete={(report) => setReadinessReport(report)}
                  />
                ) : (
                  <div className="text-center py-8">
                    <p className="text-sm text-muted-foreground mb-2">No project code found to scan.</p>
                    <p className="text-xs text-muted-foreground">Readiness checks will be skipped, your developer will review manually.</p>
                  </div>
                )}
              </div>
              {readinessReport && readinessReport.score < 4 && (
                <p className="text-xs text-amber-600 dark:text-amber-400 mb-3 text-center">
                  Your app has some issues. You can still proceed, your developer will see these results.
                </p>
              )}
              <Button
                onClick={handleSubmit}
                className="w-full rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:opacity-90 font-medium"
              >
                <PixelLightning size={12} /> Summon App Store Expert · 500 credits
              </Button>
            </motion.div>
          )}

          {/* Step 3: Matching animation */}
          {step === "matching" && (
            <motion.div
              key="matching"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-8 text-center"
            >
              <PixelMascot size="lg" mood="building" className="mx-auto mb-6" />
              <h3 className="font-pixel text-lg font-bold mb-2 text-foreground">
                Summoning a developer...
              </h3>
              <p className="text-muted-foreground text-sm mb-5">
                Finding the best {requestTypes.find(r => r.value === selectedType)?.label.toLowerCase()} expert for you.
              </p>
              <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-accent rounded-full"
                  initial={{ width: "0%" }}
                  animate={{ width: "85%" }}
                  transition={{ duration: 3, ease: "easeInOut" }}
                />
              </div>
              <p className="text-[11px] text-muted-foreground mt-3">We'll match you as fast as possible</p>
            </motion.div>
          )}

          {/* Step 4a: Matched! */}
          {step === "matched" && (
            <motion.div
              key="matched"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-8 text-center"
            >
              <PixelMascot size="lg" mood="happy" className="mx-auto mb-6" />
              <h3 className="font-pixel text-lg font-bold mb-2 text-foreground">
                Developer Found! <PixelParty size={16} />
              </h3>
              <p className="text-muted-foreground text-sm mb-6">
                A developer has been matched to your request and is joining your session now.
              </p>
              <Button
                onClick={() => {
                  onClose();
                  if (helpRequestId) {
                    window.location.href = `/session/${helpRequestId}`;
                  }
                }}
                className="w-full rounded-full bg-accent text-accent-foreground hover:opacity-90 mb-2"
              >
                <PixelLightning size={14} white /> Join Live Session
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  if (helpRequestId && onOpenChat) {
                    onOpenChat(helpRequestId);
                  }
                  onClose();
                }}
                className="w-full rounded-full"
              >
                <MessageSquare className="w-4 h-4 mr-2" /> Chat Only
              </Button>
            </motion.div>
          )}

          {/* Step 4b: Queued, no devs available right now */}
          {step === "queued" && (
            <motion.div
              key="queued"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-8 text-center"
            >
              <PixelMascot size="lg" mood="idle" className="mx-auto mb-5" />
              <h3 className="font-pixel text-lg font-bold mb-2 text-foreground">
                You're in the queue
              </h3>
              <p className="text-muted-foreground text-sm mb-1">
                No {requestTypes.find(r => r.value === selectedType)?.label.toLowerCase()} experts are available right now.
              </p>
              <p className="text-muted-foreground text-sm mb-1">
                Queue position: <span className="font-medium text-foreground">#{queuePosition}</span>
              </p>
              <p className="text-muted-foreground text-sm mb-6">
                We'll notify you the moment someone's ready.
              </p>

              <div className="editorial-card bg-secondary/50 p-4 rounded-xl mb-5 text-left">
                <div className="flex items-center gap-2 mb-2">
                  <Bell className="w-4 h-4 text-accent" />
                  <span className="text-sm font-medium text-foreground">You'll be notified via</span>
                </div>
                <div className="flex gap-2">
                  <span className="text-xs px-2.5 py-1 rounded-full bg-accent/10 text-accent font-medium">In-app</span>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-accent/10 text-accent font-medium">Email</span>
                </div>
              </div>

              <div className="space-y-2">
                <Button
                  onClick={onClose}
                  className="w-full rounded-full bg-accent text-accent-foreground hover:opacity-90"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" /> Keep Building
                </Button>
                <Button
                  variant="ghost"
                  onClick={handleCancel}
                  className="w-full rounded-full text-muted-foreground text-sm"
                >
                  Cancel Request
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
