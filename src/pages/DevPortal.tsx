import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Clock, ChevronDown, ChevronUp, MessageSquare, ExternalLink, Globe, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useDevProfile, useUpdateDevProfile, useToggleOnline } from "@/hooks/useDevProfile";
import { useIncomingRequests, useActiveHelpRequests, useAcceptHelpRequest, usePassHelpRequest } from "@/hooks/useHelpRequests";
import DevChat from "@/components/DevChat";
import JobCard from "@/components/JobCard";
import {
  PixelLightning, PixelHammer, PixelChart, PixelCheck, PixelCompass,
  PixelRobot, PixelKey, PixelDatabase, PixelCalendar, PixelStar, PixelStore,
} from "@/components/PixelIcons";
import { useDevRetainers } from "@/hooks/useRetainers";
import RetainerDashboard from "@/components/RetainerDashboard";
import { useChallenges, useMyBadges, useMyAttempts } from "@/hooks/useChallenges";
import { BadgeCard, BadgeIcon } from "@/components/DevBadges";
import { Link, useNavigate } from "@/lib/router-compat";
import TierBadge from "@/components/TierBadge";
import TierProgress from "@/components/TierProgress";
import DevEarnings from "@/components/DevEarnings";
import AcademyPortalCard from "@/components/academy/AcademyPortalCard";

import PixelAvatarGenerator from "@/components/PixelAvatarGenerator";
import { supabase } from "@/lib/supabaseClient";
import IncomingRequestNotification from "@/components/IncomingRequestNotification";

const SKILL_OPTIONS = [
  "React", "Vue", "Angular", "Node", "Python", "Go", "Rust",
  "iOS", "Android", "DevOps", "AI/ML", "UI/UX", "Databases",
  "TypeScript", "CSS", "Tailwind", "PostgreSQL", "MongoDB",
  "Redis", "Docker", "AWS", "Firebase", "Supabase",
];

const SKILL_CATEGORIES: Record<string, string[]> = {
  Frontend: ["React", "Vue", "Angular", "CSS", "Tailwind", "HTML"],
  Backend: ["Node.js", "Python", "Go", "Rust", "Java"],
  Database: ["PostgreSQL", "MongoDB", "Redis", "Supabase", "Firebase"],
  DevOps: ["Docker", "AWS", "Vercel", "CI/CD", "Linux"],
  Other: ["API Design", "Auth", "Payments", "AI/ML", "Mobile", "TypeScript"],
};

const SPECIALTIES = [
  "Bug Fix", "Feature", "UI/UX", "Performance",
  "Integration", "Architecture", "Deploy", "General",
];

const EXPERIENCE_OPTIONS = ["1-3", "3-5", "5-10", "10+"];
const AVAILABILITY_OPTIONS = ["Full-time", "Part-time", "Weekends only"];

const fade = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.4 } }),
};

/* ── FAQ Section ── */
function FAQSection() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const faqs = [
    {
      q: "How much do credits pay out?",
      a: (
        <div className="space-y-3">
          <p><strong>You earn tokens for approved work:</strong></p>
          <div className="bg-accent/5 p-3 rounded-lg border border-accent/20">
            <p className="text-sm font-pixel text-accent mb-2">Everything on SUMMON is priced in tokens.</p>
            <div className="space-y-1 text-xs">
              <p>• Human Verify, 90 tokens</p>
              <p>• Tiny Fix, 390 tokens</p>
              <p>• Bug Fix, 990 tokens</p>
              <p>• Feature Finish, 2,990 tokens</p>
              <p>• Guided Sprint, 7,490 tokens</p>
            </div>
          </div>
          <p className="text-xs">Elite developers can earn 6,000+ tokens per session, with Architecture and App Store jobs offering the highest payouts.</p>
          <p className="text-xs text-muted-foreground">Token payout rates are reviewed quarterly and may increase based on platform growth and developer performance.</p>
        </div>
      ),
    },
    {
      q: "How long are sessions?",
      a: (
        <div className="space-y-3">
          <p><strong>Sessions are project-based, not time-based:</strong></p>
          <div className="space-y-2">
            <div className="flex items-center gap-3 text-sm">
              <span className="w-3 h-3 rounded-full bg-green-500"></span>
              <span>Quick Fix: Bug fixes, small tweaks → 50 credits</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <span className="w-3 h-3 rounded-full bg-blue-500"></span>
              <span>Feature Build: New functionality, UI/UX → 150 credits</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <span className="w-3 h-3 rounded-full bg-purple-500"></span>
              <span>Architecture: Planning, structure → 300 credits</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <span className="w-3 h-3 rounded-full bg-amber-500"></span>
              <span>App Store: Mobile deployment → 500 credits</span>
            </div>
          </div>
          <p className="text-xs">You're paid for solving problems, not watching the clock. Elite developers often solve complex issues in less time and earn premium credit bonuses for efficiency.</p>
        </div>
      ),
    },
    {
      q: "How do I advance to higher tiers?",
      a: (
        <div className="space-y-3">
          <p><strong>Tier advancement is performance-based:</strong></p>
          <div className="space-y-2">
            <p className="text-sm font-medium">📊 Metrics that matter:</p>
            <div className="text-xs space-y-1 ml-4">
              <p>• Client satisfaction scores (4.8+ average)</p>
              <p>• Session completion rate (95%+)</p>
              <p>• Response time consistency</p>
              <p>• Problem-solving effectiveness</p>
              <p>• Technical skill demonstrations</p>
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium">🎯 Advancement timeline:</p>
            <div className="text-xs space-y-1 ml-4">
              <p>• Verified → Expert: 20+ successful sessions</p>
              <p>• Expert → Elite: 50+ sessions + consistent 5-star ratings</p>
            </div>
          </div>
          <p className="text-xs">Elite developers earn higher percentages and get priority matching with Architecture and App Store clients.</p>
        </div>
      ),
    },
  ];

  return (
    <motion.div 
      initial="hidden" animate="visible" variants={fade} custom={7}
      className="editorial-card p-6 space-y-4"
    >
      <h3 className="font-pixel text-lg font-bold text-foreground text-center mb-4">
        💡 How It Works
      </h3>
      <div className="space-y-3">
        {faqs.map((faq, i) => (
          <div key={i} className="border-b border-border pb-3 last:border-b-0">
            <button
              onClick={() => setOpenFaq(openFaq === i ? null : i)}
              className="w-full flex items-center justify-between text-left py-2 hover:opacity-80 transition-opacity"
            >
              <span className="font-pixel text-sm text-foreground">{faq.q}</span>
              {openFaq === i ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
            </button>
            <AnimatePresence>
              {openFaq === i && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="pt-3 text-sm text-muted-foreground">
                    {faq.a}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

const TIER_RATES = [
  { tier: "Verified", rate: "150-300 credits", color: "text-zinc-400", bg: "bg-zinc-500/10", border: "border-zinc-500/30" },
  { tier: "Expert", rate: "300-600 credits", color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/30" },
  { tier: "Elite", rate: "600-1000+ credits", color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/30" },
];

const VALUE_PROPS = [
  { icon: PixelChart, title: "Earn Premium Credits", desc: "Platform-priced sessions, no bidding wars. Top performers earn 1000+ credits per session." },
  { icon: PixelCalendar, title: "Flexible Schedule", desc: "Work when you want. Go online, get matched, go offline." },
  { icon: PixelStar, title: "Build Your Reputation", desc: "Tier system rewards quality. Elite devs earn 3x more credits." },
  { icon: PixelCompass, title: "Jobs Come to You", desc: "No proposals. No bidding. Accept or pass, it's that simple." },
  { icon: PixelStore, title: "We Handle the Rest", desc: "Payments, disputes, client management, all handled." },
];

export default function DevPortal() {
  const { user, profile } = useAuth();
  const { data: devProfile } = useDevProfile();
  const updateProfile = useUpdateDevProfile();
  const toggleOnline = useToggleOnline();
  const { data: incomingRequests } = useIncomingRequests();

  const p = devProfile || profile;
  const isDev = p?.role === "developer";
  const isLoggedIn = !!user;

  // If user has applied but not yet completed verification, track that
  const applicationStatus = (p as any)?.application_status || "none";

  return (
    <div className="min-h-screen">
      {/* Real-time incoming request notifications for devs */}
      {isDev && <IncomingRequestNotification />}
      {isDev ? (
        /* ── Developer Dashboard ── */
        <>
          <DashboardHero profile={p} />
          <div id="dev-dashboard">
            <DeveloperDashboard
              profile={p}
              toggleOnline={toggleOnline}
              updateProfile={updateProfile}
              incomingRequests={incomingRequests}
            />
          </div>
        </>
      ) : (
        /* ── Application / Onboarding Flow ── */
        <ApplicationFlow
          isLoggedIn={isLoggedIn}
          user={user}
          profile={p}
          applicationStatus={applicationStatus}
        />
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   APPLICATION FLOW, Multi-step onboarding for new devs
   ═══════════════════════════════════════════════════════════ */

function ApplicationFlow({
  isLoggedIn,
  user,
  profile,
  applicationStatus,
}: {
  isLoggedIn: boolean;
  user: any;
  profile: any;
  applicationStatus: string;
}) {
  const navigate = useNavigate();
  // Steps: 1=why join, 2=application form, 3=verification challenge, 4=profile setup, 5=welcome
  const [step, setStep] = useState(() => {
    if (applicationStatus === "approved") return 4;
    if (applicationStatus === "pending") return 3;
    return 1;
  });

  // Application form state
  const [formData, setFormData] = useState({
    skills: [] as string[],
    yearsExperience: "",
    portfolioUrl: "",
    githubUrl: "",
    linkedinUrl: "",
    bio: "",
    availability: "Full-time",
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "",
    termsAccepted: false,
  });
  const [submitting, setSubmitting] = useState(false);

  const handleFormChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const toggleSkill = (skill: string) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter((s) => s !== skill)
        : [...prev.skills, skill],
    }));
  };

  const handleSubmitApplication = async () => {
    if (!user) return;
    if (formData.skills.length === 0) {
      toast.error("Select at least one skill");
      return;
    }
    if (!formData.yearsExperience) {
      toast.error("Select your years of experience");
      return;
    }
    if (!formData.termsAccepted) {
      toast.error("Please accept the developer terms");
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.from("profiles").update({
        skills: formData.skills,
        years_experience: formData.yearsExperience,
        portfolio_url: formData.portfolioUrl || null,
        github_url: formData.githubUrl || null,
        linkedin_url: formData.linkedinUrl || null,
        bio: formData.bio || null,
        availability: formData.availability.toLowerCase().replace(/ /g, "-"),
        timezone: formData.timezone,
        terms_accepted_at: new Date().toISOString(),
        application_status: "pending",
      } as any).eq("id", user.id);

      if (error) throw error;
      toast.success("Application submitted! Complete a challenge to get verified.");
      setStep(3);
    } catch (err: any) {
      toast.error("Something went wrong: " + (err.message || "Try again"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSkipToProfile = async () => {
    // Called after completing a challenge or clicking "skip for now"
    if (!user) return;
    try {
      await supabase.from("profiles").update({
        role: "developer",
        application_status: "approved",
        tier: "verified",
      } as any).eq("id", user.id);
      setStep(4);
    } catch {
      toast.error("Failed to update status");
    }
  };

  const handleFinishSetup = async (profileData: any) => {
    if (!user) return;
    try {
      await supabase.from("profiles").update({
        ...profileData,
        role: "developer",
        application_status: "approved",
        onboarding_done: true,
      } as any).eq("id", user.id);
      setStep(5);
    } catch {
      toast.error("Failed to save profile");
    }
  };

  const handleComplete = () => {
    window.location.reload();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 md:py-16 pb-20 md:pb-16">
      {/* Progress bar */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
        <div className="flex items-center justify-center gap-2 mb-2">
          {[1, 2, 3, 4, 5].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  s === step
                    ? "bg-accent text-white scale-110"
                    : s < step
                    ? "bg-accent/20 text-accent"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {s < step ? <PixelCheck size={12} className={s < step ? "text-accent" : ""} /> : s}
              </div>
              {s < 5 && (
                <div className={`w-8 md:w-16 h-0.5 ${s < step ? "bg-accent" : "bg-muted"}`} />
              )}
            </div>
          ))}
        </div>
        <p className="text-center text-xs text-muted-foreground">
          {["Why Join", "Apply", "Verify", "Profile", "Welcome"][step - 1]}
        </p>
      </motion.div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <Step1WhyJoin
            key="step1"
            isLoggedIn={isLoggedIn}
            onContinue={() => {
              if (!isLoggedIn) {
                navigate("/signup");
                return;
              }
              setStep(2);
            }}
          />
        )}
        {step === 2 && (
          <Step2ApplicationForm
            key="step2"
            formData={formData}
            profile={profile}
            onFormChange={handleFormChange}
            onToggleSkill={toggleSkill}
            onSubmit={handleSubmitApplication}
            onBack={() => setStep(1)}
            submitting={submitting}
          />
        )}
        {step === 3 && (
          <Step3Verification
            key="step3"
            onComplete={handleSkipToProfile}
          />
        )}
        {step === 4 && (
          <Step4ProfileSetup
            key="step4"
            profile={profile}
            user={user}
            onFinish={handleFinishSetup}
          />
        )}
        {step === 5 && (
          <Step5Welcome
            key="step5"
            onDone={handleComplete}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Step 1: Why Join SUMMON ── */
function Step1WhyJoin({ isLoggedIn, onContinue }: { isLoggedIn: boolean; onContinue: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-8"
    >
      {/* Hero */}
      <div className="text-center">
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 rounded-2xl bg-accent/10 flex items-center justify-center">
            <PixelLightning size={48} />
          </div>
        </div>
        <h1 className="font-pixel text-3xl md:text-5xl font-bold text-foreground mb-4">
          Become a SUMMON Dev
        </h1>
        <p className="text-lg text-muted-foreground max-w-xl mx-auto">
          Join the marketplace where expert developers earn premium credits for real projects. No bidding. No proposals. Just code.
        </p>
      </div>

      {/* Tier Rates */}
      <div className="text-center mb-6">
        <p className="text-sm text-muted-foreground mb-4">💎 Earn credits per session, not per hour</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {TIER_RATES.map((t) => (
          <motion.div
            key={t.tier}
            initial="hidden" animate="visible" variants={fade} custom={1}
            className={`editorial-card p-4 text-center border ${t.border}`}
          >
            <p className={`font-pixel text-sm md:text-base font-bold ${t.color}`}>{t.rate}</p>
            <p className={`text-xs font-bold ${t.color} mt-1`}>{t.tier}</p>
            <p className="text-[10px] text-muted-foreground mt-1">per session</p>
          </motion.div>
        ))}
      </div>

      {/* Value Props */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {VALUE_PROPS.map(({ icon: Icon, title, desc }, i) => (
          <motion.div
            key={title}
            initial="hidden" animate="visible" variants={fade} custom={i + 2}
            className="editorial-card p-5"
          >
            <Icon size={24} className="mb-3" />
            <h3 className="font-pixel text-sm font-bold text-foreground mb-1">{title}</h3>
            <p className="text-xs text-muted-foreground">{desc}</p>
          </motion.div>
        ))}
      </div>

      {/* FAQ Section */}
      <FAQSection />

      {/* Success Stories */}
      <motion.div
        initial="hidden" animate="visible" variants={fade} custom={8}
        className="editorial-card p-6 space-y-4"
      >
        <h3 className="font-pixel text-lg font-bold text-foreground text-center mb-4">
          🌟 Developer Success Stories
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-muted/30 p-4 rounded-lg border border-border">
            <p className="text-sm text-muted-foreground mb-2">"I earned 1,500 credits this week on 5 Feature Build sessions"</p>
            <p className="text-xs font-pixel text-accent">- Sarah K., Expert React Dev</p>
          </div>
          <div className="bg-muted/30 p-4 rounded-lg border border-border">
            <p className="text-sm text-muted-foreground mb-2">"Just hit Elite tier - Architecture jobs are so rewarding"</p>
            <p className="text-xs font-pixel text-accent">- Mike R., Full-Stack Elite</p>
          </div>
          <div className="bg-muted/30 p-4 rounded-lg border border-border">
            <p className="text-sm text-muted-foreground mb-2">"Made 500 credits on an App Store deployment yesterday"</p>
            <p className="text-xs font-pixel text-accent">- David L., Mobile Expert</p>
          </div>
        </div>
      </motion.div>

      {/* CTA */}
      <div className="text-center pt-4">
        <Button
          size="lg"
          onClick={onContinue}
          className="rounded-full bg-accent text-white hover:opacity-90 font-pixel text-base px-10 gap-2"
        >
          <PixelHammer size={18} white /> {isLoggedIn ? "Start Earning Credits" : "Sign Up to Start Earning"}
        </Button>
        <p className="text-xs text-muted-foreground mt-3">Takes about 5 minutes • Start earning credits immediately</p>
      </div>
    </motion.div>
  );
}

/* ── Step 2: Application Form ── */
function Step2ApplicationForm({
  formData,
  profile,
  onFormChange,
  onToggleSkill,
  onSubmit,
  onBack,
  submitting,
}: {
  formData: any;
  profile: any;
  onFormChange: (field: string, value: any) => void;
  onToggleSkill: (skill: string) => void;
  onSubmit: () => void;
  onBack: () => void;
  submitting: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      <div className="text-center mb-2">
        <h2 className="font-pixel text-2xl md:text-3xl font-bold text-foreground mb-2">Tell Us About You</h2>
        <p className="text-sm text-muted-foreground">Help us match you with the right projects</p>
      </div>

      <div className="editorial-card p-6 space-y-5">
        {/* Name (read-only from profile) */}
        <div>
          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5 block">Full Name</label>
          <Input
            value={profile?.full_name || ""}
            disabled
            className="bg-muted/50 rounded-lg"
          />
          <p className="text-[10px] text-muted-foreground mt-1">From your account profile</p>
        </div>

        {/* Skills */}
        <div>
          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">
            Primary Skills <span className="text-accent">*</span>
            <span className="font-normal normal-case ml-1">({formData.skills.length} selected)</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {SKILL_OPTIONS.map((skill) => {
              const active = formData.skills.includes(skill);
              return (
                <button
                  key={skill}
                  onClick={() => onToggleSkill(skill)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    active ? "bg-accent text-white" : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  {skill}
                </button>
              );
            })}
          </div>
        </div>

        {/* Experience + Availability row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5 block">
              Years of Experience <span className="text-accent">*</span>
            </label>
            <Select value={formData.yearsExperience} onValueChange={(v) => onFormChange("yearsExperience", v)}>
              <SelectTrigger className="rounded-lg"><SelectValue placeholder="Select..." /></SelectTrigger>
              <SelectContent>
                {EXPERIENCE_OPTIONS.map((o) => (
                  <SelectItem key={o} value={o}>{o} years</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5 block">Availability</label>
            <Select value={formData.availability} onValueChange={(v) => onFormChange("availability", v)}>
              <SelectTrigger className="rounded-lg"><SelectValue /></SelectTrigger>
              <SelectContent>
                {AVAILABILITY_OPTIONS.map((o) => (
                  <SelectItem key={o} value={o}>{o}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Timezone */}
        <div>
          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5 block">Timezone</label>
          <Input
            value={formData.timezone}
            onChange={(e) => onFormChange("timezone", e.target.value)}
            placeholder="America/New_York"
            className="rounded-lg"
          />
        </div>

        {/* URLs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5 block">Portfolio URL</label>
            <Input
              value={formData.portfolioUrl}
              onChange={(e) => onFormChange("portfolioUrl", e.target.value)}
              placeholder="https://yoursite.com"
              className="rounded-lg"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5 block">GitHub URL</label>
            <Input
              value={formData.githubUrl}
              onChange={(e) => onFormChange("githubUrl", e.target.value)}
              placeholder="https://github.com/you"
              className="rounded-lg"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5 block">LinkedIn URL</label>
            <Input
              value={formData.linkedinUrl}
              onChange={(e) => onFormChange("linkedinUrl", e.target.value)}
              placeholder="https://linkedin.com/in/you"
              className="rounded-lg"
            />
          </div>
        </div>

        {/* Bio */}
        <div>
          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5 block">
            Why should clients pick you?
          </label>
          <Textarea
            value={formData.bio}
            onChange={(e) => {
              if (e.target.value.length <= 500) onFormChange("bio", e.target.value);
            }}
            placeholder="I'm a full-stack developer specializing in..."
            rows={3}
            className="rounded-lg resize-none"
          />
          <p className="text-[10px] text-muted-foreground mt-1 text-right">{formData.bio.length}/500</p>
        </div>

        {/* Terms */}
        <label className="flex items-start gap-3 cursor-pointer p-3 rounded-lg bg-muted/30 border border-border">
          <input
            type="checkbox"
            checked={formData.termsAccepted}
            onChange={(e) => onFormChange("termsAccepted", e.target.checked)}
            className="mt-0.5 accent-accent w-4 h-4 shrink-0"
          />
          <span className="text-xs text-muted-foreground leading-relaxed">
            I agree to the SUMMON{" "}
            <a href="/terms/developer" className="text-accent underline hover:opacity-80" target="_blank">
              Developer Terms
            </a>
            , including IP assignment on all client work and confidentiality obligations.
          </span>
        </label>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between pt-2">
        <button onClick={onBack} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
          Back
        </button>
        <Button
          onClick={onSubmit}
          disabled={submitting || !formData.termsAccepted || formData.skills.length === 0 || !formData.yearsExperience}
          className="rounded-full bg-accent text-white hover:opacity-90 font-pixel px-8 gap-2"
        >
          {submitting ? "Submitting..." : <>
            <PixelCheck size={14} white /> Submit Application
          </>}
        </Button>
      </div>
    </motion.div>
  );
}

/* ── Step 3: Verification Challenge ── */
function Step3Verification({ onComplete }: { onComplete: () => void }) {
  const navigate = useNavigate();
  const { data: challenges } = useChallenges();
  const { data: attempts } = useMyAttempts();

  // Check if they've passed any challenge
  const hasPassed = attempts?.some((a) => a.passed);

  useEffect(() => {
    if (hasPassed) {
      // Auto-advance after passing a challenge
      const timer = setTimeout(onComplete, 1500);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [hasPassed, onComplete]);

  // Pick an easy/medium challenge
  const introChallenge = challenges?.find(
    (c) => c.difficulty === "basic" || c.difficulty === "advanced"
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6 text-center"
    >
      <div className="w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center mx-auto">
        <PixelLightning size={36} />
      </div>

      <h2 className="font-pixel text-2xl md:text-3xl font-bold text-foreground">
        {hasPassed ? "Challenge Passed!" : "Verify Your Skills"}
      </h2>

      {hasPassed ? (
        <div className="space-y-4">
          <div className="w-20 h-20 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto">
            <PixelCheck size={40} className="text-emerald-500" />
          </div>
          <p className="text-muted-foreground">
            You're now a Verified SUMMON developer. Setting up your profile...
          </p>
        </div>
      ) : (
        <>
          <p className="text-muted-foreground max-w-md mx-auto">
            Complete one coding challenge to prove you've got the skills. This takes 15-30 minutes and instantly verifies you.
          </p>

          <div className="editorial-card p-6 max-w-md mx-auto text-left space-y-3">
            <div className="flex items-center gap-2 text-sm text-foreground">
              <PixelCheck size={14} /> Timed coding challenge
            </div>
            <div className="flex items-center gap-2 text-sm text-foreground">
              <PixelCheck size={14} /> Anti-cheat monitored for fairness
            </div>
            <div className="flex items-center gap-2 text-sm text-foreground">
              <PixelCheck size={14} /> Pass = instant Verified status
            </div>
            <div className="flex items-center gap-2 text-sm text-foreground">
              <PixelCheck size={14} /> Earn your first skill badge
            </div>
          </div>

          <div className="flex flex-col items-center gap-3 pt-2">
            {introChallenge ? (
              <Button
                size="lg"
                onClick={() => navigate(`/challenges/${introChallenge.id}`)}
                className="rounded-full bg-accent text-white hover:opacity-90 font-pixel px-8 gap-2"
              >
                <PixelLightning size={16} white /> Start Challenge
              </Button>
            ) : (
              <Button
                size="lg"
                onClick={() => navigate("/challenges")}
                className="rounded-full bg-accent text-white hover:opacity-90 font-pixel px-8 gap-2"
              >
                <PixelLightning size={16} white /> Browse Challenges
              </Button>
            )}
            <button
              onClick={onComplete}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Skip for now (you can verify later)
            </button>
          </div>
        </>
      )}
    </motion.div>
  );
}

/* ── Step 4: Profile Setup ── */
function Step4ProfileSetup({
  profile,
  user,
  onFinish,
}: {
  profile: any;
  user: any;
  onFinish: (data: any) => void;
}) {
  const [displayName, setDisplayName] = useState(profile?.full_name || "");
  const [bio, setBio] = useState(profile?.bio || "");
  const [skills, setSkills] = useState<string[]>(profile?.skills || []);
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url || "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pixelFile, setPixelFile] = useState<File | null>(null);
  const [showPixelator, setShowPixelator] = useState(false);

  const uploadBlob = async (blob: Blob) => {
    if (!user) return;
    setUploading(true);
    try {
      const path = `avatars/${user.id}.png`;
      const { error: uploadError } = await supabase.storage.from("avatars").upload(path, blob, { upsert: true, contentType: "image/png" });
      if (uploadError) throw uploadError;
      const { data } = supabase.storage.from("avatars").getPublicUrl(path);
      setAvatarUrl(data.publicUrl + "?t=" + Date.now());
      toast.success("8-bit avatar uploaded! 🎮");
    } catch (err: any) {
      toast.error("Upload failed: " + err.message);
    } finally {
      setUploading(false);
      setShowPixelator(false);
      setPixelFile(null);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    // Show the pixelator modal with 3 retro options
    setPixelFile(file);
    setShowPixelator(true);
  };

  const handlePixelSelect = (blob: Blob) => {
    uploadBlob(blob);
  };

  const handlePixelCancel = async () => {
    // Use original photo without pixelation
    if (!pixelFile || !user) { setShowPixelator(false); setPixelFile(null); return; }
    setUploading(true);
    setShowPixelator(false);
    try {
      const ext = pixelFile.name.split(".").pop();
      const path = `avatars/${user.id}.${ext}`;
      const { error: uploadError } = await supabase.storage.from("avatars").upload(path, pixelFile, { upsert: true });
      if (uploadError) throw uploadError;
      const { data } = supabase.storage.from("avatars").getPublicUrl(path);
      setAvatarUrl(data.publicUrl + "?t=" + Date.now());
      toast.success("Avatar uploaded!");
    } catch (err: any) {
      toast.error("Upload failed: " + err.message);
    } finally {
      setUploading(false);
      setPixelFile(null);
    }
  };

  const handleSave = async () => {
    if (!displayName.trim()) {
      toast.error("Display name is required");
      return;
    }
    setSaving(true);
    await onFinish({
      full_name: displayName.trim(),
      bio: bio.trim() || null,
      skills: skills.slice(0, 6),
      avatar_url: avatarUrl || null,
    });
    setSaving(false);
  };

  const toggleSkill = (skill: string) => {
    if (skills.includes(skill)) {
      setSkills(skills.filter((s) => s !== skill));
    } else if (skills.length < 6) {
      setSkills([...skills, skill]);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      <div className="text-center">
        <h2 className="font-pixel text-2xl md:text-3xl font-bold text-foreground mb-2">Set Up Your Profile</h2>
        <p className="text-sm text-muted-foreground">This is what clients see when they browse developers</p>
      </div>

      <div className="editorial-card p-6 space-y-6">
        {/* Avatar */}
        <div className="flex flex-col items-center">
          <div className="w-24 h-24 rounded-full bg-accent/10 flex items-center justify-center overflow-hidden mb-3 relative group">
            {avatarUrl ? (
              <img src={avatarUrl} alt="Developer avatar" className="w-full h-full object-cover" />
            ) : (
              <PixelRobot size={48} />
            )}
            <label className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer rounded-full">
              <Upload className="w-5 h-5 text-white" />
              <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
            </label>
          </div>
          <p className="text-xs text-muted-foreground">{uploading ? "Uploading..." : "Click to upload avatar"}</p>
        </div>

        {/* 8-bit Avatar Pixelator */}
        {showPixelator && pixelFile && (
          <PixelAvatarGenerator
            file={pixelFile}
            onSelect={handlePixelSelect}
            onCancel={handlePixelCancel}
          />
        )}

        {/* Display Name */}
        <div>
          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5 block">Display Name</label>
          <Input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Your name"
            className="rounded-lg"
          />
        </div>

        {/* Bio */}
        <div>
          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5 block">Bio</label>
          <Textarea
            value={bio}
            onChange={(e) => setBio(e.target.value.slice(0, 300))}
            placeholder="Full-stack developer passionate about..."
            rows={3}
            className="rounded-lg resize-none"
          />
          <p className="text-[10px] text-muted-foreground mt-1 text-right">{bio.length}/300</p>
        </div>

        {/* Skill Tags */}
        <div>
          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">
            Skill Tags <span className="font-normal normal-case">({skills.length}/6)</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {SKILL_OPTIONS.map((skill) => {
              const active = skills.includes(skill);
              const atMax = skills.length >= 6 && !active;
              return (
                <button
                  key={skill}
                  disabled={atMax}
                  onClick={() => toggleSkill(skill)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    active ? "bg-accent text-white" : atMax ? "bg-muted/50 text-muted-foreground/30 cursor-not-allowed" : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  {skill}
                </button>
              );
            })}
          </div>
        </div>

        {/* Rates are set by the platform */}
        <div className="rounded-lg border border-border bg-muted/30 p-4">
          <p className="text-xs font-bold text-foreground">Rates are set by the platform</p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            You do not set a rate. Summon prices every job and retainer, and your earnings grow with your tier, ratings, and completed work.
          </p>
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <Button
          onClick={handleSave}
          disabled={saving || !displayName.trim()}
          className="rounded-full bg-accent text-white hover:opacity-90 font-pixel px-8 gap-2"
        >
          {saving ? "Saving..." : <><PixelCheck size={14} white /> Complete Setup</>}
        </Button>
      </div>
    </motion.div>
  );
}

/* ── Step 5: Welcome ── */
function Step5Welcome({ onDone }: { onDone: () => void }) {
  const navigate = useNavigate();

  const steps = [
    { icon: PixelCompass, title: "Jobs arrive in your dashboard", desc: "When a client needs help, matching devs get notified instantly." },
    { icon: PixelLightning, title: "Accept or pass", desc: "Review the request, accept to start a session, or pass to the next dev." },
    { icon: PixelChart, title: "Get paid", desc: "Complete the job, get rated, earn credits. Higher tier = higher earnings." },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-8 text-center"
    >
      <div className="w-20 h-20 rounded-2xl bg-emerald-500/10 flex items-center justify-center mx-auto">
        <PixelCheck size={48} className="text-emerald-500" />
      </div>

      <div>
        <h2 className="font-pixel text-3xl md:text-4xl font-bold text-foreground mb-2">You're In!</h2>
        <p className="text-muted-foreground max-w-md mx-auto">
          Welcome to SUMMON. Here's how it works:
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto">
        {steps.map(({ icon: Icon, title, desc }, i) => (
          <motion.div
            key={title}
            initial="hidden" animate="visible" variants={fade} custom={i + 1}
            className="editorial-card p-5 text-left"
          >
            <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center mb-3">
              <Icon size={20} />
            </div>
            <h4 className="font-pixel text-xs font-bold text-foreground mb-1">{title}</h4>
            <p className="text-xs text-muted-foreground">{desc}</p>
          </motion.div>
        ))}
      </div>

      <div className="editorial-card p-5 max-w-md mx-auto text-left space-y-3">
        <h4 className="font-pixel text-sm font-bold text-foreground">Quick Actions</h4>
        <button
          onClick={() => navigate("/challenges")}
          className="w-full flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors text-left"
        >
          <PixelLightning size={16} />
          <div>
            <p className="text-sm font-medium text-foreground">Take a Challenge</p>
            <p className="text-xs text-muted-foreground">Level up to Expert or Elite</p>
          </div>
        </button>
        <div className="p-3 rounded-lg bg-accent/5 border border-accent/20">
          <p className="text-xs text-accent font-medium">
            Your first job could arrive any minute, make sure notifications are on!
          </p>
        </div>
      </div>

      <Button
        size="lg"
        onClick={onDone}
        className="rounded-full bg-accent text-white hover:opacity-90 font-pixel px-10 gap-2"
      >
        <PixelChart size={16} white /> Go to Dashboard
      </Button>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════
   DEVELOPER DASHBOARD, for existing devs
   ═══════════════════════════════════════════════════════════ */

function DashboardHero({ profile }: { profile: any }) {
  return (
    <motion.section
      initial="hidden" animate="visible" variants={fade} custom={0}
      className="px-4 py-8 md:py-12 text-center max-w-3xl mx-auto"
    >
      <h1 className="font-pixel text-2xl md:text-3xl font-bold text-foreground mb-2 flex items-center justify-center gap-3">
        Developer Dashboard
        <TierBadge tier={profile?.tier || "verified"} size="md" />
      </h1>
      <p className="text-sm text-muted-foreground">Manage your profile, jobs, and earnings</p>
    </motion.section>
  );
}

function DeveloperDashboard({
  profile,
  toggleOnline,
  updateProfile,
  incomingRequests,
}: {
  profile: any;
  toggleOnline: ReturnType<typeof useToggleOnline>;
  updateProfile: ReturnType<typeof useUpdateDevProfile>;
  incomingRequests: any;
}) {
  const online = profile.is_online ?? false;
  const navigate = useNavigate();
  const [editingSkills, setEditingSkills] = useState(false);
  const [editingSpecialties, setEditingSpecialties] = useState(false);
  const [localSkills, setLocalSkills] = useState<string[]>(profile.skills || []);
  const [localSpecialties, setLocalSpecialties] = useState<string[]>(profile.specialties || []);

  const handleToggle = async (val: boolean) => {
    try {
      await toggleOnline.mutateAsync(val);
      toast.success(val ? "You're online! Ready for requests." : "You're offline.");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleSaveSkills = async () => {
    try {
      await updateProfile.mutateAsync({ skills: localSkills });
      setEditingSkills(false);
      toast.success("Skills updated!");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleSaveSpecialties = async () => {
    try {
      await updateProfile.mutateAsync({ specialties: localSpecialties });
      setEditingSpecialties(false);
      toast.success("Specialties updated!");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <section className="px-4 md:px-10 max-w-[1200px] mx-auto pb-20 md:pb-8">
      {/* Status Toggle */}
      <motion.div initial="hidden" animate="visible" variants={fade} custom={1}
        className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
        {/* Quick Actions */}
        <div className="flex items-center gap-2">
          <Link to="/challenges">
            <Button variant="outline" size="sm" className="rounded-full text-xs gap-1.5">
              <PixelLightning size={12} /> Take a Challenge
            </Button>
          </Link>
          <Link to={`/dev/${profile.id}`}>
            <Button variant="outline" size="sm" className="rounded-full text-xs gap-1.5">
              <PixelRobot size={12} /> Public Profile
            </Button>
          </Link>
        </div>

        {/* Online Toggle */}
        <button
          onClick={() => handleToggle(!online)}
          className={`flex items-center gap-3 px-6 py-3 rounded-full border-2 transition-all cursor-pointer ${
            online
              ? "border-emerald-500 bg-emerald-500/10 shadow-[0_0_20px_rgba(16,185,129,0.2)]"
              : "border-border bg-card"
          }`}
        >
          <span className={`w-3 h-3 rounded-full transition-colors ${online ? "bg-emerald-500 animate-pulse" : "bg-muted-foreground/40"}`} />
          <span className="text-sm font-bold text-foreground">{online ? "Online" : "Offline"}</span>
          <Switch checked={online} onCheckedChange={handleToggle} />
        </button>
      </motion.div>

      {/* Overview Cards */}
      <motion.div initial="hidden" animate="visible" variants={fade} custom={2}
        className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-5 mb-8">
        {[
          { label: "Jobs Done", value: String(profile.total_completed_jobs ?? profile.total_sessions ?? 0), icon: <PixelCheck size={16} /> },
          { label: "Rating", value: profile.avg_rating ? `${Number(profile.avg_rating).toFixed(1)}` : profile.rating ? `${Number(profile.rating).toFixed(1)}` : "-", icon: <Star className="w-4 h-4 text-yellow-500" /> },
          { label: "Earned", value: `${(profile.total_earnings ?? 0).toLocaleString()} cr`, icon: <PixelChart size={16} /> },
          { label: "Avg Response", value: profile.avg_response_time ? `${Math.round(profile.avg_response_time / 60)}m` : "-", icon: <Clock className="w-4 h-4 text-accent" /> },
        ].map((s) => (
          <div key={s.label} className="editorial-card p-4 md:p-5">
            <div className="flex items-center gap-2 mb-1">
              {s.icon}
              <span className="text-[10px] md:text-xs tracking-wider uppercase text-muted-foreground font-semibold">{s.label}</span>
            </div>
            <span className="font-pixel text-lg md:text-2xl font-bold text-foreground">{s.value}</span>
          </div>
        ))}
      </motion.div>

      {/* Tier Progress + Earnings + Academy */}
      <motion.div initial="hidden" animate="visible" variants={fade} custom={2.5}
        className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <TierProgress />
        <DevEarnings />
        <AcademyPortalCard />
      </motion.div>


      {/* Profile Card + Rate + Incoming */}
      <motion.div initial="hidden" animate="visible" variants={fade} custom={3}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Profile Card */}
        <div className="editorial-card p-6 lg:col-span-1">
          <div className="flex flex-col items-center text-center">
            <div className="w-20 h-20 rounded-full bg-accent/20 flex items-center justify-center mb-4 overflow-hidden">
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt="Developer profile avatar" className="w-full h-full object-cover" />
              ) : (
                <PixelRobot size={40} />
              )}
            </div>
            <div className="flex items-center gap-2">
              <h3 className="font-pixel text-lg font-bold text-foreground">{profile.full_name || "Developer"}</h3>
              <TierBadge tier={profile.tier || "verified"} size="sm" />
            </div>
            <p className="text-sm text-muted-foreground mt-1 line-clamp-3">{profile.bio || "No bio yet"}</p>
            <div className="flex items-center gap-1 mt-3">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} className={`w-4 h-4 ${s <= Math.round(profile.avg_rating ?? profile.rating ?? 0) ? "text-yellow-500 fill-yellow-500" : "text-muted-foreground/30"}`} />
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-2">{profile.total_completed_jobs ?? profile.total_sessions ?? 0} jobs completed</p>

            {/* External Links */}
            <div className="flex items-center gap-3 mt-3">
              {profile.portfolio_url && (
                <a href={profile.portfolio_url} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-accent transition-colors">
                  <Globe className="w-4 h-4" />
                </a>
              )}
              {profile.github_url && (
                <a href={profile.github_url} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-accent transition-colors">
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
              {(profile as any).linkedin_url && (
                <a href={(profile as any).linkedin_url} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-accent transition-colors">
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Pricing + Incoming */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Platform pricing */}
          <div className="editorial-card p-6">
            <h3 className="font-pixel text-base font-bold text-foreground mb-2 flex items-center gap-2">
              <PixelLightning size={16} /> Pricing is set by the platform
            </h3>
            <p className="text-xs text-muted-foreground">
              Summon prices every job and retainer in credits, so you never set or negotiate a rate. Your payout grows with your tier, ratings, and completed work.
            </p>
          </div>

          {/* Incoming Requests */}
          <IncomingRequestsPanel incomingRequests={incomingRequests} userId={profile.id} />
        </div>
      </motion.div>

      {/* Skills Editor */}
      <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fade} custom={4}
        className="editorial-card p-6 mb-6">
        <button
          onClick={() => setEditingSkills(!editingSkills)}
          className="w-full flex items-center justify-between cursor-pointer"
        >
          <h3 className="font-pixel text-base font-bold text-foreground flex items-center gap-2">
            <PixelKey size={16} /> Skills
            <span className="text-xs text-muted-foreground font-sans font-normal ml-2">({localSkills.length} selected)</span>
          </h3>
          {editingSkills ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
        </button>

        {!editingSkills && localSkills.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {localSkills.map((s) => (
              <span key={s} className="px-3 py-1 rounded-full bg-accent/10 text-accent text-xs font-medium">{s}</span>
            ))}
          </div>
        )}

        <AnimatePresence>
          {editingSkills && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="mt-4 space-y-4">
                {Object.entries(SKILL_CATEGORIES).map(([cat, skills]) => (
                  <div key={cat}>
                    <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-2">{cat}</p>
                    <div className="flex flex-wrap gap-2">
                      {skills.map((skill) => {
                        const active = localSkills.includes(skill);
                        return (
                          <button
                            key={skill}
                            onClick={() => setLocalSkills(active ? localSkills.filter((s) => s !== skill) : [...localSkills, skill])}
                            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                              active ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
                            }`}
                          >
                            {skill}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
                <Button onClick={handleSaveSkills} disabled={updateProfile.isPending} className="rounded-full bg-accent text-accent-foreground hover:opacity-90 gap-2">
                  <PixelCheck size={14} white /> Save Skills
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Specialties Editor */}
      <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fade} custom={5}
        className="editorial-card p-6 mb-8">
        <button
          onClick={() => setEditingSpecialties(!editingSpecialties)}
          className="w-full flex items-center justify-between cursor-pointer"
        >
          <h3 className="font-pixel text-base font-bold text-foreground flex items-center gap-2">
            <PixelHammer size={16} /> Specialties
            <span className="text-xs text-muted-foreground font-sans font-normal ml-2">({localSpecialties.length}/3 selected)</span>
          </h3>
          {editingSpecialties ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
        </button>

        {!editingSpecialties && localSpecialties.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {localSpecialties.map((s) => (
              <span key={s} className="px-3 py-1 rounded-full bg-accent/10 text-accent text-xs font-medium">{s}</span>
            ))}
          </div>
        )}

        <AnimatePresence>
          {editingSpecialties && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="mt-4">
                <p className="text-xs text-muted-foreground mb-3">Pick your top specialties (max 3):</p>
                {localSpecialties.length >= 3 && (
                  <p className="text-xs text-accent font-medium mb-2">Maximum 3 selected. Deselect one to change.</p>
                )}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {SPECIALTIES.map((spec) => {
                    const active = localSpecialties.includes(spec);
                    const atMax = localSpecialties.length >= 3 && !active;
                    return (
                      <button
                        key={spec}
                        disabled={atMax}
                        onClick={() => setLocalSpecialties(active ? localSpecialties.filter((s) => s !== spec) : [...localSpecialties, spec])}
                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-all border ${
                          active ? "bg-accent text-accent-foreground border-accent" : atMax ? "bg-card text-muted-foreground/30 border-border cursor-not-allowed opacity-50" : "bg-card text-muted-foreground border-border hover:border-accent/50"
                        }`}
                      >
                        {spec}
                      </button>
                    );
                  })}
                </div>
                <Button onClick={handleSaveSpecialties} disabled={updateProfile.isPending} className="mt-4 rounded-full bg-accent text-accent-foreground hover:opacity-90 gap-2">
                  <PixelCheck size={14} white /> Save Specialties
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Skill Challenges */}
      <SkillChallengesSection skills={localSkills} />

      {/* Active Chat Sessions */}
      <ActiveChatSessions />

      {/* Retainer Settings */}
      <RetainerSettingsSection profile={profile} updateProfile={updateProfile} />

      {/* Recent Sessions */}
      <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fade} custom={6}
        className="editorial-card p-6 mb-8">
        <h3 className="font-pixel text-base font-bold text-foreground flex items-center gap-2 mb-4">
          <PixelDatabase size={16} /> Recent Sessions
        </h3>
        <p className="text-sm text-muted-foreground">Session history will appear here as you complete help requests.</p>
      </motion.div>
    </section>
  );
}

/* ─── Incoming Requests Panel ─── */
function IncomingRequestsPanel({ incomingRequests, userId }: { incomingRequests: any; userId: string }) {
  const acceptRequest = useAcceptHelpRequest();
  const passRequest = usePassHelpRequest();
  const navigate = useNavigate();
  const [passedIds, setPassedIds] = useState<Set<string>>(new Set());

  const handleAccept = (id: string) => {
    navigate(`/dev-portal/job/${id}`);
  };

  const handlePass = async (id: string) => {
    try {
      await passRequest.mutateAsync(id);
      setPassedIds((prev) => new Set(prev).add(id));
      toast("Passed, sent to next developer");
    } catch (err: any) {
      toast.error(err.message || "Failed to pass");
    }
  };


  const visible = (incomingRequests || []).filter(
    (r: any) => !passedIds.has(r.id) && ["pending", "matching", "matched", "open_queue"].includes(r.status)
  );

  return (
    <div className="editorial-card p-6 flex-1">
      <h3 className="font-pixel text-base font-bold text-foreground mb-3 flex items-center gap-2">
        <PixelCompass size={16} /> Incoming Requests
        {visible.length > 0 && (
          <span className="ml-2 px-2 py-0.5 rounded-full bg-accent text-accent-foreground text-xs font-bold">{visible.length}</span>
        )}
      </h3>
      {!visible.length ? (
        <p className="text-sm text-muted-foreground">No incoming requests yet. Go online to start receiving them!</p>
      ) : (
        <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
          <AnimatePresence>
            {visible.slice(0, 10).map((req: any) => (
              <JobCard
                key={req.id}
                request={req}
                onAccept={handleAccept}
                onPass={handlePass}
                isAccepting={acceptRequest.isPending}
                isPassing={passRequest.isPending}
                currentUserId={userId}
              />
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

/* ─── Active Chat Sessions ─── */
function ActiveChatSessions() {
  const { data: activeRequests } = useActiveHelpRequests();
  const [openChatId, setOpenChatId] = useState<string | null>(null);

  if (!activeRequests?.length) return null;

  return (
    <>
      <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fade} custom={5.5}
        className="editorial-card p-6 mb-6">
        <h3 className="font-pixel text-base font-bold text-foreground flex items-center gap-2 mb-4">
          <MessageSquare className="w-4 h-4 text-accent" /> Active Sessions
        </h3>
        <div className="space-y-2">
          {activeRequests.map((req: any) => (
            <button
              key={req.id}
              onClick={() => setOpenChatId(req.id)}
              className="w-full flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors text-left"
            >
              <div>
                <p className="text-sm font-medium text-foreground">{req.description || "Help session"}</p>
                <span className="text-xs text-muted-foreground">
                  {new Date(req.created_at).toLocaleDateString()}, {req.status}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs text-accent font-bold">Open Chat</span>
              </div>
            </button>
          ))}
        </div>
      </motion.div>

      <AnimatePresence>
        {openChatId && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[70] bg-black/30"
              onClick={() => setOpenChatId(null)}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed top-0 right-0 bottom-0 w-full md:w-[400px] z-[71] bg-background border-l border-border shadow-2xl"
            >
              <DevChat helpRequestId={openChatId} onClose={() => setOpenChatId(null)} />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

/* ─── Skill Challenges Section ─── */
function SkillChallengesSection({ skills }: { skills: string[] }) {
  const { data: challenges } = useChallenges();
  const { data: badges } = useMyBadges();
  const { data: attempts } = useMyAttempts();

  const passedIds = new Set(attempts?.filter((a) => a.passed).map((a) => a.challenge_id) || []);
  const relevantChallenges = (challenges || []).filter(
    (c) => skills.length === 0 || skills.some((s) => s.toLowerCase() === c.skill.toLowerCase())
  ).slice(0, 6);

  const diffColors: Record<string, string> = {
    basic: "bg-emerald-500/20 text-emerald-400",
    advanced: "bg-yellow-500/20 text-yellow-400",
    elite: "bg-purple-500/20 text-purple-400",
  };
  const diffBadge: Record<string, string> = { basic: "verified", advanced: "expert", elite: "elite" };

  return (
    <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fade} custom={5}
      className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-pixel text-base font-bold text-foreground flex items-center gap-2">
          <PixelLightning size={16} /> Skill Challenges
        </h3>
        <Link to="/challenges" className="text-xs text-accent font-bold hover:underline">View All</Link>
      </div>

      {badges && badges.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
          {badges.slice(0, 3).map((b) => <BadgeCard key={b.id} badge={b} />)}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {relevantChallenges.map((c) => {
          const passed = passedIds.has(c.id);
          return (
            <Link key={c.id} to={`/challenges/${c.id}`}
              className={`editorial-card-hover p-4 block ${passed ? "border-emerald-500/30" : ""}`}>
              <div className="flex items-center justify-between mb-2">
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${diffColors[c.difficulty]}`}>
                  {c.difficulty.toUpperCase()}
                </span>
                <div className="flex items-center gap-1">
                  {passed && <PixelCheck size={14} className="text-emerald-500" />}
                  <BadgeIcon tier={diffBadge[c.difficulty] || "verified"} size={14} />
                </div>
              </div>
              <h4 className="font-pixel text-xs font-bold text-foreground mb-0.5">{c.title}</h4>
              <p className="text-xs text-muted-foreground">{c.skill}</p>
            </Link>
          );
        })}
      </div>
    </motion.div>
  );
}

/* ─── Retainer Settings ─── */
function RetainerSettingsSection({ profile, updateProfile }: { profile: any; updateProfile: any }) {
  const [acceptsRetainers, setAcceptsRetainers] = useState(profile.accepts_retainers ?? false);
  const [minHours, setMinHours] = useState(profile.min_retainer_hours ?? 10);
  const [maxHours, setMaxHours] = useState(profile.max_monthly_hours ?? 40);
  const { data: devRetainers } = useDevRetainers();

  const handleToggle = async (val: boolean) => {
    setAcceptsRetainers(val);
    try {
      await updateProfile.mutateAsync({ accepts_retainers: val });
      toast.success(val ? "Now accepting retainer clients!" : "Retainers disabled");
    } catch {
      toast.error("Failed to update");
    }
  };

  return (
    <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fade} custom={5.5}
      className="editorial-card p-6 mb-6">
      <h3 className="font-pixel text-base font-bold text-foreground flex items-center gap-2 mb-4">
        <PixelCalendar size={16} /> Retainer Settings
      </h3>

      <div className="flex items-center justify-between mb-4">
        <div>
          <span className="text-sm font-medium text-foreground">Accept retainer clients</span>
          <p className="text-xs text-muted-foreground">Let builders hire you monthly at a discount</p>
        </div>
        <Switch checked={acceptsRetainers} onCheckedChange={handleToggle} />
      </div>

      {acceptsRetainers && (
        <div className="space-y-3 border-t border-border pt-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Min retainer hours</span>
            <div className="flex items-center gap-2">
              <Slider value={[minHours]} onValueCommit={async (v) => { setMinHours(v[0]); await updateProfile.mutateAsync({ min_retainer_hours: v[0] }); }} onValueChange={(v) => setMinHours(v[0])} min={5} max={40} step={5} className="w-24" />
              <span className="font-pixel text-sm text-accent w-10 text-right">{minHours}h</span>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Max monthly hours</span>
            <div className="flex items-center gap-2">
              <Slider value={[maxHours]} onValueCommit={async (v) => { setMaxHours(v[0]); await updateProfile.mutateAsync({ max_monthly_hours: v[0] }); }} onValueChange={(v) => setMaxHours(v[0])} min={10} max={160} step={10} className="w-24" />
              <span className="font-pixel text-sm text-accent w-10 text-right">{maxHours}h</span>
            </div>
          </div>
        </div>
      )}

      {devRetainers && devRetainers.length > 0 && (
        <div className="mt-4 border-t border-border pt-4">
          <h4 className="text-sm font-medium text-foreground mb-3">Active Retainers ({devRetainers.length})</h4>
          <RetainerDashboard />
        </div>
      )}
    </motion.div>
  );
}
