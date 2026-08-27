import { useState } from "react";
import { motion } from "framer-motion";
import { Loader2, Rocket, Wrench, Plug } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Link, useNavigate } from "@/lib/router-compat";
import PixelMascot from "@/components/PixelMascot";
import { PixelCheck, PixelLightning, PixelShield, PixelStar } from "@/components/PixelIcons";
import { useCountryOptions } from "@/hooks/useGeo";
import { GeoSuggestInput } from "@/components/ui/geo-suggest-input";
import { validateInviteCode } from "@/lib/inviteCode.functions";
import { waitlistJoin } from "@/lib/waitlistJoin.functions";

const fade = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

const BENEFITS = [
  { icon: PixelLightning, title: "AI builds the first pass", desc: "Describe what you want and Summon writes the first working version." },
  { icon: PixelStar, title: "Summon a human", desc: "When the AI gets stuck, a vetted developer drops into your live session." },
  { icon: PixelShield, title: "Your work stays private", desc: "Every session is covered by an agreement with NDA and IP assignment built in." },
  { icon: PixelCheck, title: "Ship, do not stall", desc: "Publish to your own subdomain once the build actually works." },
];

const STAGES = [
  { value: "idea", label: "Idea, nothing built yet" },
  { value: "prototype", label: "Prototype or half-built app" },
  { value: "launched", label: "Launched, needs fixes" },
  { value: "team", label: "Team or agency with several projects" },
];

const TOOLS = [
  { value: "summon", label: "Starting fresh in Summon" },
  { value: "lovable", label: "Lovable" },
  { value: "replit", label: "Replit" },
  { value: "cursor", label: "Cursor" },
  { value: "bolt", label: "Bolt" },
  { value: "other", label: "Something else" },
];

export default function BuilderApply() {
  const navigate = useNavigate();
  const [accessCode, setAccessCode] = useState("");
  const [codeLoading, setCodeLoading] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [stage, setStage] = useState("");
  const [tool, setTool] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [blocker, setBlocker] = useState("");
  const [country, setCountry] = useState("");
  const [stateRegion, setStateRegion] = useState("");
  const [city, setCity] = useState("");
  const [emailConsent, setEmailConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [position, setPosition] = useState<number | null>(null);

  const countryOptions = useCountryOptions();

  const handleUseCode = async () => {
    if (!accessCode.trim()) {
      toast.error("Enter your access or promo code");
      return;
    }
    setCodeLoading(true);
    try {
      const result = await validateInviteCode({ data: { code: accessCode, audience: "builder" } });
      if (!result.valid) {
        toast.error(result.reason || "That code isn't valid");
        return;
      }
      navigate(`/signup?code=${encodeURIComponent(accessCode.trim().toUpperCase())}`);
    } catch {
      toast.error("Could not check that code. Try again.");
    } finally {
      setCodeLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!fullName.trim()) { toast.error("Add your full name"); return; }
    if (!email.trim()) { toast.error("Add your email so we can contact you"); return; }
    if (!stage) { toast.error("Tell us what stage you are at"); return; }
    if (!tool) { toast.error("Tell us where you are building today"); return; }
    if (!projectDescription.trim()) { toast.error("Tell us what you are building"); return; }
    if (!emailConsent) { toast.error("Confirm we can email you about your access"); return; }

    setLoading(true);
    try {
      const summary = [
        "Builder application",
        `Stage: ${stage}`,
        `Building in: ${tool}`,
        company ? `Company: ${company}` : "",
        `Project: ${projectDescription}`,
        blocker ? `Biggest blocker: ${blocker}` : "",
      ].filter(Boolean).join(" | ");

      const result = await waitlistJoin({
        data: {
          email,
          full_name: fullName,
          company,
          role: "builder",
          audience_segment: tool === "summon" ? "build-on-summon" : "existing-platforms",
          country,
          state_region: stateRegion,
          city,
          use_case: summary,
          source: "builder_apply",
          email_consent: true,
          email_consent_at: new Date().toISOString(),
        },
      });
      setPosition(result?.position ?? null);
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: any) {
      toast.error(err?.message || "Could not submit your application. Try again.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-background">
        <div className="mx-auto max-w-3xl px-4 py-20 text-center space-y-8">
          <div className="flex justify-center">
            <PixelMascot size="lg" mood="happy" />
          </div>
          <div className="space-y-3">
            <h1 className="font-pixel text-3xl md:text-4xl font-bold text-foreground">You are on the waitlist</h1>
            <p className="mx-auto max-w-xl text-muted-foreground">
              We have your application. Our team reviews every request and will contact you by email with next steps, including your access code when a spot opens.
            </p>
            {position !== null && (
              <p className="text-sm text-muted-foreground">
                Your position: <span className="font-mono text-accent">#{position}</span>
              </p>
            )}
          </div>
          <div className="mx-auto max-w-md rounded-xl border border-accent/20 bg-accent/5 p-6 text-left space-y-2 text-sm text-muted-foreground">
            <p className="font-pixel text-sm font-bold text-foreground">What happens next</p>
            <div className="flex items-start gap-2"><PixelCheck size={14} className="mt-1 text-accent shrink-0" /><span>We review what you are building and how soon you need help.</span></div>
            <div className="flex items-start gap-2"><PixelCheck size={14} className="mt-1 text-accent shrink-0" /><span>Early access opens in batches, newest builders first in line by fit.</span></div>
            <div className="flex items-start gap-2"><PixelCheck size={14} className="mt-1 text-accent shrink-0" /><span>You get an access code by email, then you can create your account.</span></div>
          </div>
          <Button onClick={() => navigate("/")} size="lg" className="rounded-full bg-accent text-white hover:opacity-90 font-pixel px-10">
            Back to home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-4 py-16 md:py-24 space-y-12">
        <motion.div initial="hidden" animate="visible" variants={fade} className="text-center space-y-5">
          <div className="flex justify-center">
            <PixelMascot size="lg" mood="waving" />
          </div>
          <p className="font-pixel text-xs uppercase tracking-[0.25em] text-accent">Builder early access</p>
          <h1 className="font-pixel text-4xl md:text-5xl font-bold text-foreground">
            Get access to Summon
          </h1>
          <p className="mx-auto max-w-2xl text-muted-foreground">
            AI builds the first pass. A vetted human fixes the hard parts. You ship it. Access is limited during early access, so tell us what you are building and we will bring you in.
          </p>
        </motion.div>

        <motion.div initial="hidden" animate="visible" variants={fade} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {BENEFITS.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-xl border border-border bg-card p-6 text-left">
              <Icon size={28} className="mb-3 text-accent" />
              <h2 className="font-pixel text-lg font-bold text-foreground mb-1">{title}</h2>
              <p className="text-sm text-muted-foreground">{desc}</p>
            </div>
          ))}
        </motion.div>

        <div className="mx-auto max-w-md rounded-xl border border-border bg-card p-5 space-y-3">
          <div>
            <p className="font-pixel text-sm font-bold text-foreground">Have an access code?</p>
            <p className="mt-1 text-xs text-muted-foreground">
              An access code creates your account right away so you can start building.
            </p>
          </div>
          <Input
            placeholder="Access or promo code"
            className="rounded-xl uppercase"
            value={accessCode}
            onChange={(e) => setAccessCode(e.target.value)}
            disabled={codeLoading}
          />
          <Button variant="outline" onClick={handleUseCode} disabled={codeLoading || !accessCode.trim()} className="w-full rounded-full gap-2">
            {codeLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Rocket className="w-4 h-4" />}
            Create my account
          </Button>
        </div>

        <div className="space-y-6">
          <div className="text-center">
            <h2 className="font-pixel text-2xl md:text-3xl font-bold text-foreground">No code? Apply here</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Complete this and you are on the waitlist with your application attached.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card p-6 md:p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Full Name</label>
                <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Jane Doe" className="rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Email</label>
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="rounded-lg" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Company or project name (optional)</label>
                <Input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Acme" className="rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Where are you today?</label>
                <Select value={stage} onValueChange={setStage}>
                  <SelectTrigger className="rounded-lg"><SelectValue placeholder="Select your stage" /></SelectTrigger>
                  <SelectContent>
                    {STAGES.map((option) => (
                      <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">Where are you building right now?</label>
              <Select value={tool} onValueChange={setTool}>
                <SelectTrigger className="rounded-lg">
                  <SelectValue placeholder="Select a tool" />
                </SelectTrigger>
                <SelectContent>
                  {TOOLS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">What are you building?</label>
              <Textarea
                value={projectDescription}
                onChange={(e) => setProjectDescription(e.target.value)}
                placeholder="A short description of the product, who it is for, and where you want it to be in 30 days."
                rows={4}
                maxLength={500}
                className="rounded-lg resize-none"
              />
              <p className="mt-1 text-right text-xs text-muted-foreground">{projectDescription.length}/500</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">What is blocking you? (optional)</label>
              <Textarea
                value={blocker}
                onChange={(e) => setBlocker(e.target.value)}
                placeholder="The bug, integration, or feature the AI keeps failing on."
                rows={3}
                maxLength={400}
                className="rounded-lg resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">Location (optional)</label>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <Select value={country} onValueChange={(value) => { setCountry(value); setStateRegion(""); setCity(""); }}>
                  <SelectTrigger className="rounded-lg"><SelectValue placeholder="Country" /></SelectTrigger>
                  <SelectContent>
                    {countryOptions.map((option) => (
                      <SelectItem key={option} value={option}>{option}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <GeoSuggestInput
                  kind="region"
                  country={country}
                  value={stateRegion}
                  onChange={(value) => { setStateRegion(value); setCity(""); }}
                  placeholder="State / region"
                  className="rounded-lg"
                />
                <GeoSuggestInput
                  kind="city"
                  country={country}
                  region={stateRegion}
                  value={city}
                  onChange={setCity}
                  placeholder="City"
                  className="rounded-lg"
                />

              </div>
            </div>

            <label className="flex items-start gap-3 rounded-lg border border-border bg-background/60 p-4">
              <Checkbox checked={emailConsent} onCheckedChange={(checked) => setEmailConsent(checked === true)} className="mt-0.5" />
              <span className="text-xs leading-relaxed text-muted-foreground">
                I agree to receive emails from Summon about my early access request, product updates, and launch news. I can unsubscribe at any time.
              </span>
            </label>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-muted-foreground">
                Are you a developer instead?{" "}
                <Link to="/dev-apply" className="text-accent font-medium hover:underline">Apply to the dev network</Link>
              </p>
              <Button
                onClick={handleSubmit}
                disabled={loading}
                className="rounded-full bg-accent text-white hover:opacity-90 font-pixel px-8 gap-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wrench className="w-4 h-4" />}
                Submit application
              </Button>
            </div>
          </div>
        </div>

        <div className="text-center text-xs text-muted-foreground">
          <Plug className="mx-auto mb-2 h-4 w-4" />
          Already have an account? <Link to="/login" className="text-accent font-medium hover:underline">Log in</Link>
        </div>
      </div>
    </div>
  );
}
