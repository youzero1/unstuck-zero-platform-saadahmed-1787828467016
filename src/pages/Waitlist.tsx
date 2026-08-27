import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { Link, useNavigate } from "@/lib/router-compat";
import { ArrowLeft, ArrowRight, Copy, Check, Share2, Code2, Plug, UserRoundCheck, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  PixelLightning,
  PixelStar,
  PixelParty,
  PixelShield,
  PixelRobot,
} from "@/components/PixelIcons";
import { supabase } from "@/lib/supabaseClient";
import { waitlistJoin } from "@/lib/waitlistJoin.functions";
import { useCountryOptions } from "@/hooks/useGeo";
import { GeoSuggestInput } from "@/components/ui/geo-suggest-input";

const fade = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.12, duration: 0.55, ease: [0.25, 0.4, 0.25, 1] as [number, number, number, number] },
  }),
};

const earlyPerks = [
  { icon: PixelLightning, title: "AI Code Builder", desc: "Build full apps with Summon, your AI coding assistant" },
  { icon: PixelStar, title: "Summon a Dev", desc: "Get matched with a real developer in under 60 seconds" },
  { icon: PixelShield, title: "Early Member Badge", desc: "Permanent badge + free Pro month for early members" },
  { icon: PixelRobot, title: "One-Click Deploy", desc: "Ship to your own subdomain with a single click" },
];

const audienceOptions = [
  {
    value: "build-on-summon",
    label: "Build on Summon",
    eyebrow: "AI builder plus human devs",
    desc: "Start the product inside Summon, then bring in vetted human developers when you need help finishing, fixing, or shipping.",
    benefit: "Best when you want one place to build, summon help, and get to production.",
    icon: UserRoundCheck,
  },
  {
    value: "existing-platforms",
    label: "Bring a dev into my current tool",
    eyebrow: "Lovable, Replit, Cursor, Bolt, and more",
    desc: "Keep building where you already work, then summon a developer directly into that session when the AI gets stuck.",
    benefit: "Best when your project already lives in another builder and you need expert backup.",
    icon: Plug,
  },
  {
    value: "developer",
    label: "Earn as a developer",
    eyebrow: "Apply to the vetted developer network",
    desc: "Join paid Summon sessions where founders need real engineering help to debug, polish, integrate, and ship.",
    benefit: "We review your background, work samples, technical judgment, communication, and location fit before you go live.",
    icon: Code2,
  },
];

function AnimatedCounter({ target }: { target: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView || target === 0) return;
    let start = 0;
    const step = Math.max(1, Math.floor(target / 60));
    const interval = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(interval); }
      else setCount(start);
    }, 25);
    return () => clearInterval(interval);
  }, [inView, target]);

  return <span ref={ref}>{count.toLocaleString()}</span>;
}

export default function Waitlist() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [segments, setSegments] = useState<string[]>(["build-on-summon"]);
  const [fullName, setFullName] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [country, setCountry] = useState("");
  const [stateRegion, setStateRegion] = useState("");
  const [city, setCity] = useState("");
  const [emailConsent, setEmailConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [signed, setSigned] = useState(false);
  const [position, setPosition] = useState(0);
  const [referralCode, setReferralCode] = useState("");
  const [totalSignups, setTotalSignups] = useState(0);
  const [leaderboard, setLeaderboard] = useState<{ email: string; referrals: number }[]>([]);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  // Check URL for referral (SSR-safe)
  const urlRef = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("ref") || "" : "";

  useEffect(() => {
    fetchStats();
  }, []);

  async function fetchStats() {
    try {
      const data = await waitlistJoin({ data: { action: "stats" } });
      if (data) {
        setTotalSignups(data.total || 0);
        setLeaderboard(data.leaderboard || []);
      }
    } catch {
      // silently fail, counter starts at 0
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !fullName.trim()) return;
    if (!emailConsent) {
      setError("Please confirm we can email you about Summon access and updates.");
      return;
    }
    setLoading(true);
    setError("");
    const location = [city, stateRegion, country].map((part) => part.trim()).filter(Boolean).join(", ");
    try {
      const data = await waitlistJoin({
        data: {
          email,
          referredBy: urlRef,
          audience_segment: segments.join(","),
          full_name: fullName,
          company,
          role,
          country,
          state_region: stateRegion,
          city,
          location,
          email_consent: emailConsent,
          email_consent_at: new Date().toISOString(),
          use_case: location ? `location:${location}` : undefined,
          source: "waitlist_page",
        },
      });
      setPosition(data?.position || data?.position === 0 ? data.position : totalSignups + 1);
      setReferralCode(data?.referral_code || (data as any)?.referralCode || btoa(email).slice(0, 8));
      setTotalSignups(data?.total_signups || data?.total || totalSignups + 1);
      setSigned(true);
    } catch (err: any) {
      setError(err.message || "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  }

  function toggleSegment(value: string) {
    setSegments((current) => {
      const next = current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value];
      return next.length ? next : [value];
    });
  }

  const referralLink = `https://summon.dev/waitlist?ref=${referralCode}`;
  const developerSelected = segments.includes("developer");
  const developerApplicationLink = `/dev-apply?from=waitlist&ref=${encodeURIComponent(referralCode)}`;
  const countryOptions = useCountryOptions();

  function copyLink() {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function shareTwitter() {
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(
        "Just joined the @summon_dev waitlist. AI builds your app, real devs fix the hard parts. Get early access:"
      )}&url=${encodeURIComponent(referralLink)}`,
      "_blank"
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="max-w-[1200px] mx-auto flex items-center justify-between h-16 px-4 md:px-6">
          <Link to="/" className="text-xl font-pixel font-bold text-foreground tracking-tight">
            SUMMON
          </Link>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/"><ArrowLeft className="w-4 h-4 mr-1" /> Back</Link>
          </Button>
        </div>
      </nav>

      <div className="pt-28 md:pt-32 pb-20 px-4 md:px-6">
        <div className="max-w-[600px] mx-auto">
          <AnimatePresence mode="wait">
            {!signed ? (
              <motion.div key="form" initial="hidden" animate="visible" exit={{ opacity: 0 }} variants={fade} custom={0} className="text-center">
                <motion.div variants={fade} custom={0}>
                  <PixelParty size={40} className="mx-auto mb-6" />
                </motion.div>
                <motion.h1 variants={fade} custom={1} className="font-pixel text-2xl sm:text-3xl md:text-5xl font-bold mb-4">
                  Get Early Access
                </motion.h1>
                <motion.p variants={fade} custom={2} className="text-muted-foreground text-lg mb-2">
                  Build with AI. Stuck? Summon a real developer in seconds.
                </motion.p>
                <motion.p variants={fade} custom={2.5} className="text-muted-foreground text-sm mb-8">
                  AI code builder, live dev marketplace, one-click deploy, all in one platform.
                </motion.p>

                {/* Counter */}
                <motion.div variants={fade} custom={3} className="mb-8">
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-accent/30 bg-accent/5">
                    <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                    <span className="text-sm font-medium">
                      <span className="text-accent font-pixel"><AnimatedCounter target={totalSignups} /></span> builders on the waitlist
                    </span>
                  </div>
                </motion.div>

                <motion.form variants={fade} custom={4} onSubmit={handleSubmit} className="max-w-[520px] mx-auto mb-4 space-y-3">
                  <div className="space-y-3 text-left">
                    <p className="text-sm font-semibold text-foreground">I'm most interested in...</p>
                    <div className="grid grid-cols-1 gap-2">
                      {audienceOptions.map(({ value, label, eyebrow, desc, benefit, icon: Icon }) => {
                        const active = segments.includes(value);
                        return (
                          <button
                            type="button"
                            key={value}
                            onClick={() => toggleSegment(value)}
                            className={`group flex min-h-[116px] items-start gap-3 rounded-lg border p-4 text-left transition-colors ${
                              active
                                ? "border-accent bg-accent text-white"
                                : "border-border bg-card text-foreground hover:border-accent/50"
                            }`}
                          >
                            <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md border ${
                              active
                                ? "border-white/30 bg-white/15"
                                : "border-border bg-background text-accent"
                            }`}>
                              <Icon className="h-4 w-4" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className={`block text-[11px] font-semibold uppercase ${
                                active ? "text-white/75" : "text-muted-foreground"
                              }`}>
                                {eyebrow}
                              </span>
                              <span className="mt-0.5 block text-sm font-bold leading-tight">{label}</span>
                              <span className={`mt-1.5 block text-xs leading-relaxed ${
                                active ? "text-white/85" : "text-muted-foreground"
                              }`}>
                                {desc}
                              </span>
                              <span className={`mt-2 block text-xs font-semibold leading-relaxed ${
                                active ? "text-white" : "text-foreground"
                              }`}>
                                {benefit}
                              </span>
                            </span>
                            {active && <Check className="mt-1 h-4 w-4 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  {developerSelected && (
                    <div className="rounded-lg border border-accent/30 bg-accent/5 p-4 text-left">
                      <p className="text-sm font-bold text-foreground">Join the waitlist first, then apply as a developer.</p>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        You'll get your referral link here, then we will hand you into the developer application where we vet identity, work samples, technical judgment, communication, availability, location, and platform fit before paid Summon sessions.
                      </p>
                    </div>
                  )}
                  <div className="grid grid-cols-1 gap-3">
                    <Input
                      placeholder="Your name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      className="h-12 rounded-lg px-4 bg-card border-border/50"
                    />
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <Input
                        placeholder="Company or project name"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        className="h-12 rounded-lg px-4 bg-card border-border/50"
                      />
                      <Input
                        placeholder="Role"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="h-12 rounded-lg px-4 bg-card border-border/50"
                      />
                    </div>
                    <Input
                      type="email"
                      placeholder="your@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="h-12 rounded-lg px-4 bg-card border-border/50"
                    />
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <Select
                        value={country}
                        onValueChange={(value) => {
                          setCountry(value);
                          setStateRegion("");
                          setCity("");
                        }}
                      >
                        <SelectTrigger className="h-12 rounded-lg bg-card px-4 border-border/50">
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
                        country={country}
                        value={stateRegion}
                        onChange={(value) => { setStateRegion(value); setCity(""); }}
                        placeholder="State / region"
                        className="h-12 rounded-lg bg-card px-4 border-border/50"
                      />
                      <div className="relative">
                        <MapPin className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <GeoSuggestInput
                          kind="city"
                          country={country}
                          region={stateRegion}
                          value={city}
                          onChange={setCity}
                          placeholder="City"
                          className="h-12 rounded-lg bg-card pl-11 pr-4 border-border/50"
                        />
                      </div>

                    </div>
                    <p className="text-left text-xs text-muted-foreground">
                      Helps us match by market, language, availability, and local demand.
                    </p>
                  </div>
                  <label className="flex items-start gap-3 rounded-lg border border-border/50 bg-card/70 p-4 text-left">
                    <Checkbox
                      checked={emailConsent}
                      onCheckedChange={(checked) => setEmailConsent(checked === true)}
                      className="mt-0.5"
                    />
                    <span className="text-xs leading-relaxed text-muted-foreground">
                      I agree to receive emails from Summon about early access, product updates, referral rewards, and developer marketplace opportunities. I can unsubscribe at any time.
                    </span>
                  </label>
                  <div className="flex justify-center">
                    <Button
                      type="submit"
                      disabled={loading || !emailConsent || !fullName.trim() || !email}
                      size="lg"
                      className="rounded-full px-8 bg-accent text-accent-foreground hover:bg-accent/90 font-medium shadow-[0_0_30px_rgba(249,115,22,0.3)]"
                    >
                      {loading ? "Joining..." : <><PixelLightning size={14} white /> Join Waitlist</>}
                    </Button>
                  </div>
                </motion.form>
                {error && <p className="text-red-400 text-sm">{error}</p>}
                <motion.p variants={fade} custom={5} className="text-xs text-muted-foreground">
                  No spam. We'll email you when it's your turn.
                </motion.p>
              </motion.div>
            ) : (
              <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
                <PixelParty size={48} className="mx-auto mb-6" />
                <h1 className="font-pixel text-3xl md:text-4xl font-bold mb-3">You're in.</h1>
                <p className="text-muted-foreground text-lg mb-2">
                  You're <span className="text-accent font-pixel font-bold">#{position}</span> on the waitlist.
                </p>
                <p className="text-muted-foreground text-sm mb-8">
                  Move up by referring friends. Each referral bumps you up 5 spots.
                </p>

                {/* Referral link */}
                <div className="rounded-xl border border-border/50 bg-card/50 p-6 mb-8 text-left">
                  <p className="text-sm font-medium mb-3">Your referral link:</p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 text-xs bg-secondary/80 rounded-lg px-3 py-2.5 text-accent truncate">
                      {referralLink}
                    </code>
                    <Button variant="outline" size="sm" onClick={copyLink} className="shrink-0">
                      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>

                {developerSelected && (
                  <div className="rounded-xl border border-accent/30 bg-accent/5 p-6 mb-8 text-left">
                    <p className="font-pixel text-lg font-bold text-foreground">Next: developer application</p>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      Your waitlist spot is saved. Keep your referral link, then continue into the vetted developer flow so we can review your skills, work samples, location, and availability for paid Summon sessions.
                    </p>
                    <Button
                      className="mt-4 rounded-full bg-accent text-accent-foreground hover:bg-accent/90"
                      onClick={() => navigate(developerApplicationLink)}
                    >
                      Continue to Developer Application <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                )}

                {/* Share buttons */}
                <div className="flex flex-col sm:flex-row gap-3 justify-center mb-8">
                  <Button variant="outline" className="rounded-full" onClick={shareTwitter}>
                    <Share2 className="w-4 h-4 mr-2" /> Share on X
                  </Button>
                  <Button variant="outline" className="rounded-full" onClick={copyLink}>
                    {copied ? <><Check className="w-4 h-4 mr-2" /> Copied!</> : <><Copy className="w-4 h-4 mr-2" /> Copy Link</>}
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Leaderboard */}
          {leaderboard.length > 0 && (
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fade} custom={0} className="mt-16">
              <h3 className="font-pixel text-xl font-bold text-center mb-6">Top Referrers</h3>
              <div className="rounded-xl border border-border/50 bg-card/30 overflow-hidden">
                {leaderboard.slice(0, 10).map((entry, i) => (
                  <div key={i} className={`flex items-center justify-between px-5 py-3 ${i < leaderboard.length - 1 ? "border-b border-border/30" : ""}`}>
                    <div className="flex items-center gap-3">
                      <span className={`font-pixel text-sm font-bold ${i < 3 ? "text-accent" : "text-muted-foreground"}`}>
                        #{i + 1}
                      </span>
                      <span className="text-sm">{entry.email.replace(/(.{2}).*(@.*)/, "$1***$2")}</span>
                    </div>
                    <span className="text-sm text-accent font-medium">{entry.referrals} referrals</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Early access perks */}
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fade} custom={0} className="mt-16">
            <h3 className="font-pixel text-xl font-bold text-center mb-8">What early access gets you</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {earlyPerks.map((perk, i) => (
                <motion.div
                  key={perk.title}
                  variants={fade}
                  custom={i + 1}
                  className="rounded-xl border border-border/40 bg-card/30 p-5 hover:border-accent/20 transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center mb-3">
                    <perk.icon size={20} />
                  </div>
                  <p className="font-pixel text-sm font-bold mb-1">{perk.title}</p>
                  <p className="text-xs text-muted-foreground">{perk.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-10 px-6 border-t border-border/50 text-center">
        <span className="text-sm text-muted-foreground">
          &copy; 2026 SUMMON. A product by Unstuck Labs.
        </span>
      </footer>
    </div>
  );
}
