import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Github, Loader2, Copy, Twitter, Linkedin, FileText, Clock, ClipboardCheck, MapPin, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import VideoIntroRecorder from "@/components/VideoIntroRecorder";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabaseClient";
import { useNavigate, Link } from "@/lib/router-compat";
import {
  PixelLightning, PixelCheck, PixelStar, PixelShield, PixelHammer, 
  PixelChart, PixelHeart, PixelCompass
} from "@/components/PixelIcons";
import PixelMascot from "@/components/PixelMascot";
import { useCountryOptions } from "@/hooks/useGeo";
import { GeoSuggestInput } from "@/components/ui/geo-suggest-input";
import { validateInviteCode, consumeInviteCode } from "@/lib/inviteCode.functions";
import { waitlistJoin } from "@/lib/waitlistJoin.functions";

const SPECIALTIES = [
  "React", "Next.js", "TypeScript", "Node.js", "Python", "Supabase",
  "PostgreSQL", "AWS", "Mobile (React Native)", "AI/ML", "DevOps", "UI/UX"
];

const EXPERIENCE_LEVELS = [
  { value: "junior", label: "Junior (1-3 years)" },
  { value: "mid", label: "Mid (3-5 years)" },
  { value: "senior", label: "Senior (5-10 years)" },
  { value: "lead", label: "Lead (10+ years)" }
];

const fade = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
};

const TOKEN_ECONOMY_POINTS = [
  {
    title: "Complete real jobs",
    desc: "Earn Summon tokens when client work is approved. Better scoped jobs and harder problems carry stronger token potential."
  },
  {
    title: "Build a trust score",
    desc: "Ratings, response speed, completion quality, repeat clients, and clean handoffs improve your standing in the marketplace."
  },
  {
    title: "Move up tiers",
    desc: "Qualified developers can advance from verified to preferred to elite, with better matching priority and stronger token earning potential."
  },
  {
    title: "Stay sticky",
    desc: "The longer you perform well on Summon, the more signal you build. More signal means better jobs, better clients, and better upside."
  }
];

const DEVELOPER_FAQS = [
  {
    q: "How do developers earn?",
    a: "Developers earn Summon tokens for approved work. Tokenomics are being finalized, so we are not publishing a fixed cash conversion yet. The model is designed to reward completed jobs, reliability, quality, and long-term contribution."
  },
  {
    q: "Why tokens instead of only hourly pay?",
    a: "Hourly pay rewards time. Summon needs to reward outcomes, speed, trust, and repeat performance. Tokens let the marketplace recognize developers who finish hard jobs and keep clients coming back."
  },
  {
    q: "What improves my earning potential?",
    a: "Completed sessions, strong reviews, fast response times, fewer disputes, clean communication, verified skills, repeat client demand, and consistent availability all improve your marketplace position."
  },
  {
    q: "When is Summon launching?",
    a: "Public launch is planned for 2027. Developer applications are open now so the first vetted cohort can be reviewed, tested, and prepared before launch."
  },
  {
    q: "Who should apply?",
    a: "Developers who can read unfamiliar code, fix broken AI-built apps, communicate clearly, and ship under pressure. React, TypeScript, Supabase, backend, mobile, DevOps, and AI-tool debugging skills are especially useful."
  }
];

interface ApplicationData {
  specialties: string[];
  experienceLevel: string;
  portfolioUrl: string;
  motivation: string;
  githubUsername: string;
  resumeUrl: string;
  linkedinUrl: string;
  country: string;
  stateRegion: string;
  city: string;
  emailConsent: boolean;
  workSampleUrl: string;
  videoIntroUrl: string;
  availability: string;
  assessmentPreference: string;
  launchCohort: string;
}

export default function DevApply() {
  const { user, signInWithGitHub } = useAuth();
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(typeof window === "undefined" ? "" : window.location.search);
  const cameFromWaitlist = searchParams.get("from") === "waitlist";
  const waitlistReferralCode = searchParams.get("ref") || "";
  const previewMode = searchParams.get("preview") === "steps";
  const requestedStep = Number(searchParams.get("step"));
  const initialStep = [1, 2, 3, 4].includes(requestedStep) ? requestedStep : 1;
  const [step, setStep] = useState(initialStep);
  const [loading, setLoading] = useState(false);
  const [inviteCodes, setInviteCodes] = useState<string[]>([]);
  const [accessCode, setAccessCode] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [waitlistDone, setWaitlistDone] = useState(false);
  const [waitlistPosition, setWaitlistPosition] = useState<number | null>(null);

  const [applicationData, setApplicationData] = useState<ApplicationData>({
    specialties: [],
    experienceLevel: "",
    portfolioUrl: "",
    motivation: "",
    githubUsername: "",
    resumeUrl: "",
    linkedinUrl: "",
    country: "",
    stateRegion: "",
    city: "",
    emailConsent: false,
    workSampleUrl: "",
    videoIntroUrl: "",
    availability: "flexible",
    assessmentPreference: "coding-screen",
    launchCohort: "2027 launch"
  });




  useEffect(() => {
    if (!previewMode) return;
    const nextParams = new URLSearchParams(window.location.search);
    nextParams.set("preview", "steps");
    nextParams.set("step", String(step));
    window.history.replaceState(null, "", `${window.location.pathname}?${nextParams.toString()}`);
  }, [previewMode, step]);

  const handleGitHubConnect = async () => {
    try {
      setLoading(true);
      if (!user) {
        if (!accessCode.trim()) {
          toast.error("Enter your developer invite or promo code to continue");
          return;
        }
        const result = await validateInviteCode({
          data: { code: accessCode, audience: "developer" },
        });
        if (!result.valid) {
          toast.error(result.reason || "That code isn't valid");
          return;
        }
        try {
          await consumeInviteCode({ data: { code: accessCode } });
        } catch {
          /* non-blocking */
        }
      }
      const nextParams = new URLSearchParams({ step: "2" });
      if (cameFromWaitlist) nextParams.set("from", "waitlist");
      if (waitlistReferralCode) nextParams.set("ref", waitlistReferralCode);
      await signInWithGitHub(`${window.location.origin}/dev-apply?${nextParams.toString()}`);
    } catch (err) {
      toast.error("Failed to connect GitHub");
    } finally {
      setLoading(false);
    }
  };


  const toggleSpecialty = (specialty: string) => {
    setApplicationData(prev => ({
      ...prev,
      specialties: prev.specialties.includes(specialty)
        ? prev.specialties.filter(s => s !== specialty)
        : [...prev.specialties, specialty]
    }));
  };

  const handleWaitlistApplication = async () => {
    if (!contactName.trim()) { toast.error("Add your full name"); return; }
    if (!contactEmail.trim()) { toast.error("Add your email so we can contact you"); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contactEmail.trim())) {
      toast.error("Enter a valid email address, like you@example.com");
      return;
    }
    if (applicationData.specialties.length === 0) { toast.error("Please select at least one specialty"); return; }
    if (!applicationData.experienceLevel) { toast.error("Please select your experience level"); return; }
    if (!applicationData.motivation.trim()) { toast.error("Please tell us why you want to join SUMMON"); return; }
    if (!applicationData.resumeUrl.trim() && !applicationData.linkedinUrl.trim()) {
      toast.error("Add a resume or LinkedIn profile so we can verify your background");
      return;
    }
    if (!applicationData.workSampleUrl.trim()) { toast.error("Add a shipped project, repo, or work sample"); return; }
    if (!applicationData.videoIntroUrl.trim()) { toast.error("Record your short video intro so we know you are a real person"); return; }
    
    if (!applicationData.emailConsent) { toast.error("Confirm we can email you about your application"); return; }

    setLoading(true);
    try {
      const summary = [
        `Developer application`,
        `Experience: ${applicationData.experienceLevel}`,
        `Specialties: ${applicationData.specialties.join(", ")}`,
        
        applicationData.githubUsername ? `GitHub: ${applicationData.githubUsername}` : "",
        applicationData.linkedinUrl ? `LinkedIn: ${applicationData.linkedinUrl}` : "",
        applicationData.resumeUrl ? `Resume: ${applicationData.resumeUrl}` : "",
        applicationData.workSampleUrl ? `Work sample: ${applicationData.workSampleUrl}` : "",
        applicationData.portfolioUrl ? `Portfolio: ${applicationData.portfolioUrl}` : "",
        applicationData.videoIntroUrl ? `Video intro: ${applicationData.videoIntroUrl}` : "",
        `Why: ${applicationData.motivation}`,
      ].filter(Boolean).join(" | ");

      const result = await waitlistJoin({
        data: {
          email: contactEmail,
          full_name: contactName,
          role: "developer",
          audience_segment: "developer",
          country: applicationData.country,
          state_region: applicationData.stateRegion,
          city: applicationData.city,
          use_case: summary,
          source: "dev_apply_waitlist",
          email_consent: true,
          email_consent_at: new Date().toISOString(),
          referredBy: waitlistReferralCode,
        },
      });
      setWaitlistPosition(result?.position ?? null);
      setWaitlistDone(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: any) {
      toast.error(err?.message || "Could not submit your application. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitApplication = async () => {
    if (!user) {
      await handleWaitlistApplication();
      return;
    }
    if (applicationData.specialties.length === 0) {
      toast.error("Please select at least one specialty");
      return;
    }
    if (!applicationData.experienceLevel) {
      toast.error("Please select your experience level");
      return;
    }
    if (!applicationData.motivation.trim()) {
      toast.error("Please tell us why you want to join SUMMON");
      return;
    }
    if (!applicationData.resumeUrl.trim() && !applicationData.linkedinUrl.trim()) {
      toast.error("Add a resume or LinkedIn profile so we can verify your background");
      return;
    }
    if (!applicationData.country.trim() || !applicationData.stateRegion.trim() || !applicationData.city.trim()) {
      toast.error("Add your country, state or region, and city");
      return;
    }
    if (!applicationData.workSampleUrl.trim()) {
      toast.error("Add a shipped project, repo, or work sample");
      return;
    }
    if (!applicationData.videoIntroUrl.trim()) {
      toast.error("Record your short video intro so we know you are a real person");
      return;
    }
    if (!applicationData.emailConsent) {
      toast.error("Confirm we can email you about your developer application and Summon opportunities");
      return;
    }

    setLoading(true);
    try {
      const location = [applicationData.city, applicationData.stateRegion, applicationData.country]
        .map((part) => part.trim())
        .filter(Boolean)
        .join(", ");
      const insertPayload = {
        user_id: user!.id,
        github_username: applicationData.githubUsername,
        specialties: applicationData.specialties,
        experience_level: applicationData.experienceLevel,
        motivation: applicationData.motivation,
        portfolio_url: applicationData.portfolioUrl || null,
        resume_url: applicationData.resumeUrl || null,
        linkedin_url: applicationData.linkedinUrl || null,
        country: applicationData.country,
        state_region: applicationData.stateRegion,
        city: applicationData.city,
        location,
        email_consent: applicationData.emailConsent,
        email_consent_at: new Date().toISOString(),
        work_sample_url: applicationData.workSampleUrl || null,
        video_intro_url: applicationData.videoIntroUrl || null,
        availability: applicationData.availability,
        assessment_preference: applicationData.assessmentPreference,
        launch_cohort: applicationData.launchCohort,
        status: 'pending'
      } as any;

      const { error } = await supabase.from('dev_applications').insert(insertPayload);

      if (error && /country|state_region|city|location|email_consent|video_intro_url/i.test(error.message || "")) {
        const fallbackPayload = { ...insertPayload };
        delete fallbackPayload.country;
        delete fallbackPayload.state_region;
        delete fallbackPayload.city;
        delete fallbackPayload.location;
        delete fallbackPayload.email_consent;
        delete fallbackPayload.email_consent_at;
        delete fallbackPayload.video_intro_url;
        const fallbackMotivation = `Location: ${location}${applicationData.videoIntroUrl ? `\nVideo intro: ${applicationData.videoIntroUrl}` : ""}\n\n${insertPayload.motivation}`;
        const { error: fallbackError } = await supabase.from('dev_applications').insert({
          ...fallbackPayload,
          motivation: fallbackMotivation
        } as any);
        if (fallbackError) throw fallbackError;
      } else if (error) {
        throw error;
      }


      // Update profile status
      await supabase.from('profiles').update({
        dev_application_status: 'pending',
        dev_specialties: applicationData.specialties,
        dev_github_username: applicationData.githubUsername
      }).eq('id', user!.id);

      toast.success("Application submitted successfully!");
      setStep(3);
    } catch (err: any) {
      toast.error("Failed to submit application: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteChallenge = async () => {
    setLoading(true);
    try {
      await supabase
        .from('dev_applications')
        .update({ challenge_completed: true } as any)
        .eq('user_id', user!.id)
        .eq('status', 'pending');
      setInviteCodes([]);
      setStep(4);
    } catch (err: any) {
      toast.error("Error saving assessment status: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const copyInviteCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success("Invite code copied!");
  };

  const shareOnTwitter = () => {
    const text = "Just applied to become a certified developer at SUMMON. Join the 2027 launch cohort: summon.dev/dev-apply";
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Progress indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="sticky top-0 z-10 bg-background/80 backdrop-blur-xs border-b border-border"
      >
        <div className="max-w-4xl mx-auto px-4 py-4">
          {previewMode && (
            <div className="mb-4 rounded-lg border border-accent/30 bg-accent/10 p-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
                  Preview mode
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {[1, 2, 3, 4].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStep(s)}
                      className={`rounded-md border px-3 py-2 text-xs font-semibold transition-colors ${
                        s === step
                          ? "border-accent bg-accent text-white"
                          : "border-border bg-background text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Step {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
          {(() => {
            const steps = waitlistDone ? [1, 2] : [1, 2, 3, 4];
            const labels = waitlistDone
              ? ["Why SUMMON", "Application sent"]
              : ["Why SUMMON", "Application", "Assessment", "Welcome"];
            const activeStep = waitlistDone ? 3 : step;
            return (
              <>
                <div className="flex items-center justify-center gap-2">
                  {steps.map((s) => (
                    <div key={s} className="flex items-center gap-2">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                          s === activeStep
                            ? "bg-accent text-white scale-110"
                            : s < activeStep
                            ? "bg-accent/20 text-accent"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {s < activeStep ? <PixelCheck size={12} white={s < activeStep} /> : s}
                      </div>
                      {s < steps.length && (
                        <div className={`w-12 h-0.5 ${s < activeStep ? "bg-accent" : "bg-muted"}`} />
                      )}
                    </div>
                  ))}
                </div>
                <div className="flex justify-center mt-2">
                  <p className="text-xs text-muted-foreground">
                    {waitlistDone ? "Application sent" : labels[step - 1]}
                  </p>
                </div>
              </>
            );
          })()}
        </div>
      </motion.div>

      <div className="max-w-4xl mx-auto px-4 py-8 md:py-16 pb-20">
        {cameFromWaitlist && (
          <div className="mb-8 rounded-xl border border-accent/30 bg-accent/5 p-5 text-center">
            <p className="font-pixel text-lg font-bold text-foreground">Your waitlist spot is saved.</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Now finish the developer application so we can review your skills, work samples, location, and availability for paid Summon sessions.
            </p>
            {waitlistReferralCode && (
              <p className="mt-3 text-xs text-muted-foreground">
                Referral code: <span className="font-mono text-accent">{waitlistReferralCode}</span>
              </p>
            )}
          </div>
        )}
        {waitlistDone ? (
          <WaitlistSubmitted position={waitlistPosition} onHome={() => navigate("/")} />
        ) : (
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial="hidden"
              animate="visible"
              exit="hidden"
              variants={fade}
              className="space-y-8"
            >
              <Step1ValueProposition
                onContinue={() => user ? setStep(2) : handleGitHubConnect()}
                onApplyWithoutCode={() => setStep(2)}
                isAuthenticated={!!user}
                loading={loading}
                accessCode={accessCode}
                onAccessCodeChange={setAccessCode}
              />

            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial="hidden"
              animate="visible"
              exit="hidden"
              variants={fade}
              className="space-y-8"
            >
              <Step2Application
                applicationData={applicationData}
                setApplicationData={setApplicationData}
                onToggleSpecialty={toggleSpecialty}
                onSubmit={handleSubmitApplication}
                onBack={() => setStep(1)}
                loading={loading}
                user={user}
                contactName={contactName}
                contactEmail={contactEmail}
                onContactNameChange={setContactName}
                onContactEmailChange={setContactEmail}
              />
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial="hidden"
              animate="visible"
              exit="hidden"
              variants={fade}
              className="space-y-8"
            >
              <Step3Challenge
                onComplete={handleCompleteChallenge}
                loading={loading}
              />
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step4"
              initial="hidden"
              animate="visible"
              exit="hidden"
              variants={fade}
              className="space-y-8"
            >
              <Step4Success
                inviteCodes={inviteCodes}
                onCopyCode={copyInviteCode}
                onShareTwitter={shareOnTwitter}
                onGoToDashboard={() => navigate('/dashboard')}
              />
            </motion.div>
          )}
        </AnimatePresence>
        )}
      </div>
    </div>
  );
}

function WaitlistSubmitted({ position, onHome }: { position: number | null; onHome: () => void }) {
  return (
    <div className="text-center space-y-8">
      <div className="flex justify-center">
        <PixelMascot size="lg" mood="happy" />
      </div>
      <div className="space-y-3">
        <h2 className="font-pixel text-3xl md:text-4xl font-bold text-foreground">
          You are on the waitlist
        </h2>
        <p className="mx-auto max-w-xl text-muted-foreground">
          We have your developer application. Our team reviews every application and will contact you by email with the next steps, including your access code when a spot opens.
        </p>
        {position !== null && (
          <p className="text-sm text-muted-foreground">
            Your position: <span className="font-mono text-accent">#{position}</span>
          </p>
        )}
      </div>
      <div className="mx-auto max-w-md rounded-xl border border-accent/20 bg-accent/5 p-6 text-left space-y-3">
        <p className="font-pixel text-sm font-bold text-foreground">What happens next</p>
        <div className="space-y-2 text-sm text-muted-foreground">
          <div className="flex items-start gap-2"><PixelCheck size={14} className="mt-1 text-accent shrink-0" /><span>We review your work samples, background, and availability.</span></div>
          <div className="flex items-start gap-2"><PixelCheck size={14} className="mt-1 text-accent shrink-0" /><span>If it is a fit, we email you an assessment invite.</span></div>
          <div className="flex items-start gap-2"><PixelCheck size={14} className="mt-1 text-accent shrink-0" /><span>Approved developers get an access code to join the platform.</span></div>
        </div>
      </div>
      <Button onClick={onHome} size="lg" className="rounded-full bg-accent text-white hover:opacity-90 font-pixel px-10">
        Back to home
      </Button>
    </div>
  );
}

function Step1ValueProposition({
  onContinue,
  onApplyWithoutCode,
  isAuthenticated,
  loading,
  accessCode,
  onAccessCodeChange
}: {
  onContinue: () => void;
  onApplyWithoutCode: () => void;
  isAuthenticated: boolean;
  loading: boolean;
  accessCode: string;
  onAccessCodeChange: (value: string) => void;
}) {
  return (
    <div className="text-center space-y-8">
      {/* Hero */}
      <motion.div variants={fade} className="space-y-6">
        <div className="flex justify-center">
          <PixelMascot size="lg" mood="waving" />
        </div>
        <h1 className="font-pixel text-4xl md:text-6xl font-bold text-foreground">
          Join the Developer Network
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
          Apply for the 2027 launch cohort. We are building a vetted developer network where completed work, reliability, and reputation increase your token earning potential.
        </p>
      </motion.div>

      {/* Value Props - Uber model: better AND cheaper */}
      <motion.div variants={fade} className="grid grid-cols-3 gap-4 max-w-lg mx-auto">
        {[
          { label: "Signal", value: "Vetted", icon: PixelShield },
          { label: "Economy", value: "Tokens", icon: PixelLightning },
          { label: "Launch", value: "2027", icon: PixelStar }
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="text-center">
            <Icon size={24} className="mx-auto mb-2 text-accent" />
            <p className="font-pixel text-xl font-bold text-foreground">{value}</p>
            <p className="text-xs text-muted-foreground">{label}</p>
          </div>
        ))}
      </motion.div>

      {/* Developer Benefits */}
      <motion.div variants={fade} className="space-y-4">
        <h2 className="font-pixel text-2xl font-bold text-foreground">Developer Network Benefits</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto">
          {[
            { icon: PixelShield, title: "Verified Profile", desc: "A reviewed profile clients can trust before they summon" },
            { icon: PixelChart, title: "Token Upside", desc: "Earn tokens for approved work, then improve your potential through quality and consistency" },
            { icon: PixelStar, title: "Featured Talent", desc: "Priority review for paid test sessions and early pilots" },
            { icon: PixelLightning, title: "Fast Matching", desc: "First access to sessions that fit your skills and schedule" },
            { icon: PixelHeart, title: "Reputation Trail", desc: "Ratings, completed sessions, and proof of work from day one" },
            { icon: PixelCompass, title: "Builder Network", desc: "A selective pool of developers who can ship under pressure" }
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="bg-card border border-border rounded-xl p-6 text-left">
              <Icon size={32} className="mb-3 text-accent" />
              <h3 className="font-pixel text-lg font-bold text-foreground mb-2">{title}</h3>
              <p className="text-sm text-muted-foreground">{desc}</p>
            </div>
          ))}
        </div>
      </motion.div>

      <motion.div variants={fade} className="bg-card border border-border rounded-xl p-6 md:p-8 text-left max-w-4xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-6">
          <h2 className="font-pixel text-2xl font-bold text-foreground">How The Token Economy Works</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Tokenomics are still being finalized, but the direction is clear: the developers who finish more work, do better work, and earn more trust should get better opportunities.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {TOKEN_ECONOMY_POINTS.map((item) => (
            <div key={item.title} className="rounded-lg border border-border bg-background/60 p-4">
              <div className="flex items-start gap-3">
                <PixelCheck size={16} className="mt-1 text-accent shrink-0" />
                <div>
                  <h3 className="font-pixel text-sm font-bold text-foreground">{item.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{item.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      <motion.div variants={fade} className="bg-card border border-border rounded-xl p-6 md:p-8 text-left max-w-4xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-6">
          <h2 className="font-pixel text-2xl font-bold text-foreground">Developer FAQ</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            The short version: apply now, get vetted, prove skill, earn tokens when real work is completed.
          </p>
        </div>
        <div className="space-y-3">
          {DEVELOPER_FAQS.map((faq) => (
            <div key={faq.q} className="rounded-lg border border-border bg-background/60 p-4">
              <h3 className="font-pixel text-sm font-bold text-foreground">{faq.q}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{faq.a}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Access */}
      <motion.div variants={fade} className="space-y-4">
        <div className="bg-accent/10 border border-accent/20 rounded-xl p-6 max-w-md mx-auto">
          <PixelLightning size={24} className="mx-auto mb-2 text-accent" />
          <p className="font-pixel text-lg font-bold text-accent">2027 Launch Developer Access</p>
          <p className="text-sm text-muted-foreground mt-1">
            Apply now to be reviewed before paid Summon sessions open.
          </p>
        </div>

        {!isAuthenticated && (
          <div className="mx-auto max-w-md space-y-4 text-left">
            <div className="rounded-xl border border-border bg-card p-5 space-y-3">
              <div>
                <p className="font-pixel text-sm font-bold text-foreground">Apply now, no code needed</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Fill out the full developer application. We review every one and contact you with next steps.
                </p>
              </div>
              <Button
                size="lg"
                onClick={onApplyWithoutCode}
                disabled={loading}
                className="w-full rounded-full bg-accent text-white hover:opacity-90 font-pixel text-base py-6"
              >
                Apply for early access
              </Button>
            </div>

            <div className="rounded-xl border border-border bg-card p-5 space-y-3">
              <div>
                <p className="font-pixel text-sm font-bold text-foreground">Have an access code?</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  An access code creates your account right away so you can start using the platform.
                </p>
              </div>
              <Input
                placeholder="Access or promo code"
                className="rounded-xl uppercase"
                value={accessCode}
                onChange={(e) => onAccessCodeChange(e.target.value)}
                disabled={loading}
              />
              <Button
                variant="outline"
                onClick={onContinue}
                disabled={loading || !accessCode.trim()}
                className="w-full rounded-full gap-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Github className="w-4 h-4" />}
                Continue with GitHub
              </Button>
            </div>
          </div>
        )}

        {isAuthenticated && (
          <>
            <Button
              size="lg"
              onClick={onContinue}
              disabled={loading}
              className="rounded-full bg-accent text-white hover:opacity-90 font-pixel text-lg px-12 py-6 gap-2"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Github className="w-5 h-5" />}
              Apply Now
            </Button>
            <p className="text-xs text-muted-foreground">
              Application, background check, assessment, then certification
            </p>
          </>
        )}
      </motion.div>
    </div>
  );
}

function Step2Application({
  applicationData,
  setApplicationData,
  onToggleSpecialty,
  onSubmit,
  onBack,
  loading,
  user,
  contactName,
  contactEmail,
  onContactNameChange,
  onContactEmailChange
}: {
  applicationData: ApplicationData;
  setApplicationData: (data: ApplicationData) => void;
  onToggleSpecialty: (specialty: string) => void;
  onSubmit: () => void;
  onBack: () => void;
  loading: boolean;
  user: any;
  contactName: string;
  contactEmail: string;
  onContactNameChange: (value: string) => void;
  onContactEmailChange: (value: string) => void;
}) {
  const countryOptions = useCountryOptions();
  const [uploading, setUploading] = useState<"resume" | "sample" | null>(null);
  const [uploadedNames, setUploadedNames] = useState<{ resume?: string; sample?: string }>({});

  const handleFileUpload = async (kind: "resume" | "sample", file: File | null) => {
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      toast.error("File must be smaller than 15MB");
      return;
    }
    setUploading(kind);
    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80);
      const path = `${kind}/${crypto.randomUUID()}-${safeName}`;
      const { error } = await supabase.storage.from("dev-uploads").upload(path, file, {
        contentType: file.type || "application/octet-stream",
        upsert: false,
      });
      if (error) throw error;
      const { data, error: signErr } = await supabase.storage
        .from("dev-uploads")
        .createSignedUrl(path, 60 * 60 * 24 * 365);
      if (signErr) throw signErr;
      const url = data?.signedUrl || "";
      setApplicationData({
        ...applicationData,
        ...(kind === "resume" ? { resumeUrl: url } : { workSampleUrl: url }),
      });
      setUploadedNames({ ...uploadedNames, [kind]: safeName });
      toast.success("File uploaded");
    } catch (err: any) {
      toast.error("Upload failed: " + (err?.message || "unknown error"));
    } finally {
      setUploading(null);
    }
  };



  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="font-pixel text-3xl md:text-4xl font-bold text-foreground mb-4">
          Apply Like It Matters
        </h2>
        <p className="text-muted-foreground">We are selecting developers clients can trust for paid Summon sessions</p>
      </div>

      <div className="bg-card border border-border rounded-xl p-8 space-y-6">
        {!user && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">Full Name</label>
              <Input
                value={contactName}
                onChange={(e) => onContactNameChange(e.target.value)}
                placeholder="Jane Doe"
                className="rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">Email</label>
              <Input
                type="email"
                value={contactEmail}
                onChange={(e) => onContactEmailChange(e.target.value)}
                placeholder="you@example.com"
                className="rounded-lg"
              />
            </div>
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-foreground mb-2">
              GitHub Username
            </label>
            <Input
              value={applicationData.githubUsername}
              onChange={(e) => setApplicationData({ ...applicationData, githubUsername: e.target.value })}
              placeholder="your-github-username"
              className="rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-foreground mb-2">
              LinkedIn Profile
            </label>
            <div className="relative">
              <Linkedin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={applicationData.linkedinUrl}
                onChange={(e) => setApplicationData({ ...applicationData, linkedinUrl: e.target.value })}
                placeholder="https://linkedin.com/in/you"
                className="rounded-lg pl-9"
              />
            </div>
          </div>
        </div>

        {/* Specialties */}
        <div>
          <label className="block text-sm font-semibold text-foreground mb-3">
            Specialties ({applicationData.specialties.length} selected)
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {SPECIALTIES.map((specialty) => {
              const active = applicationData.specialties.includes(specialty);
              return (
                <button
                  key={specialty}
                  onClick={() => onToggleSpecialty(specialty)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all border ${
                    active
                      ? "bg-accent text-white border-accent"
                      : "bg-card text-muted-foreground border-border hover:border-accent/50"
                  }`}
                >
                  {specialty}
                </button>
              );
            })}
          </div>
        </div>

        {/* Experience Level */}
        <div>
          <label className="block text-sm font-semibold text-foreground mb-2">
            Experience Level
          </label>
          <Select value={applicationData.experienceLevel} onValueChange={(value) =>
            setApplicationData({ ...applicationData, experienceLevel: value })
          }>
            <SelectTrigger className="rounded-lg">
              <SelectValue placeholder="Select your experience level" />
            </SelectTrigger>
            <SelectContent>
              {EXPERIENCE_LEVELS.map(({ value, label }) => (
                <SelectItem key={value} value={value}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>




        {/* Portfolio URL */}
        <div>
          <label className="block text-sm font-semibold text-foreground mb-2">
            Portfolio URL (optional)
          </label>
          <Input
            value={applicationData.portfolioUrl}
            onChange={(e) => setApplicationData({ ...applicationData, portfolioUrl: e.target.value })}
            placeholder="https://your-portfolio.com"
            className="rounded-lg"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-foreground mb-2">
            Location
          </label>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Select
              value={applicationData.country}
              onValueChange={(value) => setApplicationData({ ...applicationData, country: value, stateRegion: "", city: "" })}
            >
              <SelectTrigger className="rounded-lg">
                <SelectValue placeholder="Country" />
              </SelectTrigger>
              <SelectContent>
                {countryOptions.map((option) => (
                  <SelectItem key={option} value={option}>{option}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <GeoSuggestInput
              kind="region"
              country={applicationData.country}
              value={applicationData.stateRegion}
              onChange={(value) => setApplicationData({ ...applicationData, stateRegion: value, city: "" })}
              placeholder="State / region"
              className="rounded-lg"
            />
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <GeoSuggestInput
                kind="city"
                country={applicationData.country}
                region={applicationData.stateRegion}
                value={applicationData.city}
                onChange={(value) => setApplicationData({ ...applicationData, city: value })}
                placeholder="City"
                className="rounded-lg pl-9"
              />
            </div>
          </div>

        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-foreground mb-2">
              Resume (link or upload)
            </label>
            <div className="relative">
              <FileText className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={applicationData.resumeUrl}
                onChange={(e) => setApplicationData({ ...applicationData, resumeUrl: e.target.value })}
                placeholder="Google Drive, PDF, or personal site"
                className="rounded-lg pl-9"
              />
            </div>
            <div className="mt-2 flex items-center gap-3">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-accent cursor-pointer">
                <Upload className="h-3.5 w-3.5" />
                {uploading === "resume" ? "Uploading..." : "Upload file"}
                <input
                  type="file"
                  className="hidden"
                  accept=".pdf,.doc,.docx,.txt,.rtf,image/*"
                  disabled={uploading === "resume"}
                  onChange={(e) => handleFileUpload("resume", e.target.files?.[0] ?? null)}
                />
              </label>
              {uploadedNames.resume && (
                <span className="text-xs text-muted-foreground truncate">{uploadedNames.resume}</span>
              )}
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-foreground mb-2">
              Work Sample (link or upload)
            </label>
            <div className="relative">
              <ClipboardCheck className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={applicationData.workSampleUrl}
                onChange={(e) => setApplicationData({ ...applicationData, workSampleUrl: e.target.value })}
                placeholder="Repo, shipped app, case study, or demo"
                className="rounded-lg pl-9"
              />
            </div>
            <div className="mt-2 flex items-center gap-3">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-accent cursor-pointer">
                <Upload className="h-3.5 w-3.5" />
                {uploading === "sample" ? "Uploading..." : "Upload file"}
                <input
                  type="file"
                  className="hidden"
                  accept=".pdf,.zip,.doc,.docx,.txt,image/*,video/*"
                  disabled={uploading === "sample"}
                  onChange={(e) => handleFileUpload("sample", e.target.files?.[0] ?? null)}
                />
              </label>
              {uploadedNames.sample && (
                <span className="text-xs text-muted-foreground truncate">{uploadedNames.sample}</span>
              )}
            </div>
          </div>
        </div>


        <VideoIntroRecorder
          value={applicationData.videoIntroUrl}
          onChange={(url) => setApplicationData({ ...applicationData, videoIntroUrl: url })}
        />

        {/* Motivation */}
        <div>
          <label className="block text-sm font-semibold text-foreground mb-2">
            Why do you want to join SUMMON?
          </label>
          <Textarea
            value={applicationData.motivation}
            onChange={(e) => setApplicationData({ ...applicationData, motivation: e.target.value })}
            placeholder="Why should SUMMON trust you with paid sessions? Mention your best shipped work, how you communicate, and where you are strongest."
            rows={4}
            className="rounded-lg resize-none"
            maxLength={500}
          />
          <p className="text-xs text-muted-foreground mt-1 text-right">
            {applicationData.motivation.length}/500
          </p>
        </div>

        <label className="flex items-start gap-3 rounded-lg border border-border bg-card/60 p-4">
          <Checkbox
            checked={applicationData.emailConsent}
            onCheckedChange={(checked) => setApplicationData({ ...applicationData, emailConsent: checked === true })}
            className="mt-0.5"
          />
          <span className="text-xs leading-relaxed text-muted-foreground">
            I agree to receive emails from Summon about my developer application, vetting steps, paid session opportunities, marketplace updates, and product updates. I can unsubscribe at any time.
          </span>
        </label>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          Back
        </button>
        <Button
          onClick={onSubmit}
          disabled={loading || applicationData.specialties.length === 0 || !applicationData.experienceLevel || !applicationData.motivation.trim() || !applicationData.workSampleUrl.trim() || !applicationData.videoIntroUrl.trim() || !applicationData.country.trim() || !applicationData.stateRegion.trim() || !applicationData.city.trim() || !applicationData.emailConsent}
          className="rounded-full bg-accent text-white hover:opacity-90 font-pixel px-8 gap-2"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <PixelCheck size={14} white />
              {user ? "Submit Application" : "Submit Application"}
            </>
          )}
        </Button>
      </div>
    </div>
  );
}

function Step3Challenge({ onComplete, loading }: { onComplete: () => void; loading: boolean }) {
  const navigate = useNavigate();

  return (
    <div className="text-center space-y-8">
      <motion.div variants={fade}>
        <div className="flex justify-center mb-6">
          <PixelMascot size="md" mood="building" />
        </div>
        <h2 className="font-pixel text-3xl md:text-4xl font-bold text-foreground mb-4">
          Complete Your Assessment
        </h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          The next step is a practical review of your code, communication, and ability to finish under real constraints.
        </p>
      </motion.div>

      <motion.div variants={fade} className="bg-card border border-border rounded-xl p-8 max-w-md mx-auto space-y-4">
        <PixelLightning size={32} className="mx-auto text-accent" />
        <h3 className="font-pixel text-lg font-bold text-foreground">Certification Requirements</h3>
        <div className="space-y-2 text-left text-sm">
          <div className="flex items-center gap-2">
            <PixelCheck size={14} className="text-green-500" />
            <span>Complete the assigned technical assessment</span>
          </div>
          <div className="flex items-center gap-2">
            <PixelCheck size={14} className="text-green-500" />
            <span>Submit work that can be reviewed by humans</span>
          </div>
          <div className="flex items-center gap-2">
            <PixelCheck size={14} className="text-green-500" />
            <span>Show clear communication and client judgment</span>
          </div>
          <div className="flex items-center gap-2">
            <PixelCheck size={14} className="text-green-500" />
            <span>Earn verified status for paid test sessions</span>
          </div>
        </div>
      </motion.div>

      <motion.div variants={fade} className="space-y-4">
        <Button
          size="lg"
          onClick={() => navigate('/challenges')}
          className="rounded-full bg-accent text-white hover:opacity-90 font-pixel text-lg px-10 py-6 gap-2"
        >
          <PixelHammer size={18} white />
          Browse Challenges
        </Button>

        <div className="text-center">
          <button
            onClick={onComplete}
            disabled={loading}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            {loading ? "Processing..." : "Mark assessment for review"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function Step4Success({
  inviteCodes,
  onCopyCode,
  onShareTwitter,
  onGoToDashboard
}: {
  inviteCodes: string[];
  onCopyCode: (code: string) => void;
  onShareTwitter: () => void;
  onGoToDashboard: () => void;
}) {
  return (
    <div className="text-center space-y-8">
      <motion.div variants={fade}>
        <div className="flex justify-center mb-6">
          <PixelMascot size="lg" mood="happy" />
        </div>
        <h2 className="font-pixel text-4xl md:text-5xl font-bold text-foreground mb-4">
          Application Submitted
        </h2>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Your application is in the review queue. Certification happens after background signal, assessment review, and availability checks.
        </p>
      </motion.div>

      {/* Review Badge */}
      <motion.div variants={fade} className="bg-accent/5 border border-accent/20 rounded-xl p-8 max-w-md mx-auto">
        <PixelShield size={48} className="mx-auto mb-4 text-accent" />
        <h3 className="font-pixel text-xl font-bold text-accent mb-2">Pending Review</h3>
        <p className="text-sm text-muted-foreground">
          Approved developers are added to the vetted network for early paid session matching.
        </p>
      </motion.div>

      {/* Invite Codes */}
      {inviteCodes.length > 0 && (
        <motion.div variants={fade} className="space-y-4">
          <h3 className="font-pixel text-xl font-bold text-foreground">Your Invite Codes</h3>
          <p className="text-sm text-muted-foreground">Share these with developers you'd recommend</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg mx-auto">
            {inviteCodes.map((code, index) => (
              <button
                key={index}
                onClick={() => onCopyCode(code)}
                className="flex items-center justify-between p-3 bg-card border border-border rounded-lg hover:border-accent/50 transition-colors"
              >
                <span className="font-mono text-sm">{code}</span>
                <Copy className="w-4 h-4 text-muted-foreground" />
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Actions */}
      <motion.div variants={fade} className="space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button
            onClick={onShareTwitter}
            variant="outline"
            size="lg"
            className="rounded-full gap-2"
          >
            <Twitter className="w-5 h-5" />
            Share on Twitter
          </Button>
          <Button
            onClick={onGoToDashboard}
            size="lg"
            className="rounded-full bg-accent text-white hover:opacity-90 font-pixel px-10 gap-2"
          >
            <PixelChart size={18} white />
            Go to Dashboard
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          We will review your profile before adding you to paid Summon sessions.
        </p>
      </motion.div>
    </div>
  );
}
