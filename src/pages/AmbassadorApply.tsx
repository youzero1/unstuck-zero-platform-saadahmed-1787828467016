import { useEffect, useMemo, useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCountryOptions } from "@/hooks/useGeo";
import { GeoSuggestInput } from "@/components/ui/geo-suggest-input";

import { Link } from "@/lib/router-compat";
import {
  ArrowLeft,
  CheckCircle2,
  Twitter,
  Linkedin,
  Instagram,
  Github,
  MessageSquare,
  Users,
  Link as LinkIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import PublicNav from "@/components/PublicNav";
import VideoIntroRecorder from "@/components/VideoIntroRecorder";
import HeadshotUpload from "@/components/HeadshotUpload";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/contexts/AuthContext";
import { TRACKS } from "@/lib/ambassadorProgram";
import { toast } from "sonner";
import { POST_AUTH_KEY } from "@/components/auth/PostAuthRedirect";
import { useMyAmbassadorApplication } from "@/hooks/useAmbassador";
import { APPLICATION_STATUS_COPY } from "@/components/ambassador/AmbassadorApplyCta";
import AmbassadorApplyIntro from "@/components/ambassador/AmbassadorApplyIntro";
import FollowUsRow from "@/components/ambassador/FollowUsRow";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Minimum answer lengths for the written questions, surfaced in the UI so
// nobody hits a disabled button without knowing why.
const MIN_EVENT_IDEA = 80;
const MIN_WHY = 80;

const SOCIALS = [
  { key: "x", label: "X / Twitter", icon: Twitter, prefix: "x.com/", base: "https://x.com/", placeholder: "yourhandle", strip: true },
  { key: "linkedin", label: "LinkedIn", icon: Linkedin, prefix: "linkedin.com/in/", base: "https://linkedin.com/in/", placeholder: "your-name", strip: true },
  { key: "instagram", label: "Instagram", icon: Instagram, prefix: "instagram.com/", base: "https://instagram.com/", placeholder: "yourhandle", strip: true },
  { key: "github", label: "GitHub", icon: Github, prefix: "github.com/", base: "https://github.com/", placeholder: "yourhandle", strip: true },
  { key: "discord", label: "Discord invite", icon: MessageSquare, prefix: "discord.gg/", base: "https://discord.gg/", placeholder: "invitecode", strip: true },
  { key: "meetup", label: "Meetup group", icon: Users, prefix: "meetup.com/", base: "https://meetup.com/", placeholder: "your-group", strip: true },
  { key: "other", label: "Other link", icon: LinkIcon, prefix: "https://", base: "https://", placeholder: "campus club page or newsletter", strip: false },
] as const;

type SocialKey = (typeof SOCIALS)[number]["key"];

function buildLinks(handles: Partial<Record<SocialKey, string>>): string[] {
  return SOCIALS.map((s) => {
    const raw = (handles[s.key] ?? "").trim();
    if (!raw) return "";
    if (/^https?:\/\//i.test(raw)) return raw;
    const cleaned = raw.replace(/^@/, "").replace(/^\/+/, "");
    if (!cleaned) return "";
    return s.base + cleaned;
  }).filter(Boolean);
}


export default function AmbassadorApply() {
  const { user, profile } = useAuth();
  const { data: existingApplication } = useMyAmbassadorApplication();
  const [introDone, setIntroDone] = useState(false);
  // Park where they were so sign in or sign up returns them to this form.
  const rememberReturn = () => {
    try {
      sessionStorage.setItem(POST_AUTH_KEY, "/ambassadors/apply");
    } catch {
      /* storage unavailable */
    }
  };
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [sent, setSent] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    track: "city",
    city: "",
    region: "",
    country: "",
    community_size: "",
    first_event_idea: "",
    availability: "",
    why_summon: "",
    video_url: "",
    headshot_url: "",
  });
  const [handles, setHandles] = useState<Partial<Record<SocialKey, string>>>({});

  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  // Prefill from the signed in account so people do not retype what we already have.
  useEffect(() => {
    if (!user) return;
    const name =
      (profile?.["full_name"] as string | undefined) ||
      (user.user_metadata?.["full_name"] as string | undefined) ||
      (user.user_metadata?.["name"] as string | undefined) ||
      "";
    setForm((f) => ({
      ...f,
      full_name: f.full_name || name,
      email: user.email || f.email || "",
    }));
  }, [user, profile]);

  const countryOptions = useCountryOptions();

  const step1Ready =
    form.full_name.trim().length > 1 && EMAIL_RE.test(form.email.trim()) && form.city.trim().length > 1;
  const step2Ready =
    form.first_event_idea.trim().length >= MIN_EVENT_IDEA && form.why_summon.trim().length >= MIN_WHY;


  const submit = async () => {
    if (!user?.id) {
      toast.error("Create your free account or sign in first so we can link this application to you.");
      return;
    }
    if (!form.headshot_url) {
      toast.error("Upload a headshot before you send the application.");
      return;
    }
    if (!form.video_url) {
      toast.error("Record your short video intro before you send the application.");
      return;
    }
    setSaving(true);
    const { error } = await supabase.from("ambassador_applications").insert({
      user_id: user.id,

      full_name: form.full_name.trim(),
      email: form.email.trim().toLowerCase(),
      track: form.track,
      city: form.city.trim(),
      country: form.country.trim() || null,
      community_links: buildLinks(handles),

      community_size: form.community_size || null,
      first_event_idea: form.first_event_idea.trim(),
      availability: form.availability || null,
      why_summon: form.why_summon.trim(),
      video_url: form.video_url,
      headshot_url: form.headshot_url,
    });
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setSent(true);
  };

  const existingStatus = existingApplication?.status as string | undefined;

  if (!sent && user && existingStatus && existingStatus !== "rejected") {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <PublicNav />
        <div className="mx-auto max-w-2xl px-6 pb-24 pt-32 text-center">
          <CheckCircle2 className="mx-auto mb-6 h-10 w-10 text-accent" />
          <h1 className="font-pixel text-3xl font-bold md:text-4xl">
            {APPLICATION_STATUS_COPY[existingStatus] ?? "Application pending review"}
          </h1>
          <p className="mt-4 text-muted-foreground">
            You have already applied, so there is nothing else to fill in. We review on a rolling
            basis and email you as soon as there is news.
          </p>
          <div className="mt-8">
            <FollowUsRow />
          </div>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild className="rounded-none border-2 border-foreground bg-accent font-pixel text-accent-foreground">
              <Link to="/ambassadors">Back to the program</Link>
            </Button>
            <Button asChild variant="outline" className="rounded-none border-2 font-pixel">
              <Link to="/ambassadors/wall">See the ambassador wall</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (sent) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <PublicNav />
        <div className="mx-auto max-w-2xl px-6 pb-24 pt-32 text-center">
          <CheckCircle2 className="mx-auto mb-6 h-10 w-10 text-accent" />
          <h1 className="font-pixel text-3xl font-bold md:text-4xl">Application received</h1>
          <p className="mt-4 text-muted-foreground">
            We review on a rolling basis. If there is a fit we will invite you to a short interview, then
            unlock the Ambassador Center where your kit, playbooks, and event tools live.
          </p>
          <div className="mt-8">
            <FollowUsRow />
          </div>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild className="rounded-none border-2 border-foreground bg-accent font-pixel text-accent-foreground">
              <Link to="/ambassadors">Back to the program</Link>
            </Button>
            <Button asChild variant="outline" className="rounded-none border-2 font-pixel">
              <Link to="/ambassadors/wall">See the ambassador wall</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <PublicNav />
      <div className="mx-auto max-w-3xl px-6 pb-24 pt-28">
        <Link
          to="/ambassadors"
          className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft size={16} /> Back to the program
        </Link>

        <h1 className="font-pixel text-3xl font-bold md:text-5xl">Apply to be an Ambassador</h1>

        {!introDone && <AmbassadorApplyIntro onDone={() => setIntroDone(true)} />}

        {introDone && !user && (
          <div className="mt-8 space-y-6">
            <div className="border-2 border-accent/50 bg-accent/10 p-6">
              <p className="font-pixel text-lg font-bold">Create your account to start</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Your application has to be linked to an account so we can unlock the Ambassador Center for
                you once you are approved. Sign up or sign in and we will bring you straight back to this
                form.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Button
                  asChild
                  className="rounded-none border-2 border-foreground bg-accent font-pixel text-accent-foreground"
                  onClick={rememberReturn}
                >
                  <Link to="/signup">Create an account</Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="rounded-none border-2 font-pixel"
                  onClick={rememberReturn}
                >
                  <Link to="/login">Sign in</Link>
                </Button>
              </div>
            </div>
            <FollowUsRow note="While you set up your account, follow along. Applicants who are active in the community get placement priority." />
          </div>
        )}

        {introDone && user && (
        <>



        <div className="mt-8 flex gap-2">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className={`h-1 flex-1 ${n <= step ? "bg-accent" : "bg-border"}`}
              aria-hidden
            />
          ))}
        </div>
        <p className="mt-2 font-pixel text-xs uppercase tracking-[0.18em] text-accent">
          Step {step} of 3
        </p>

        <div className="mt-8 space-y-6 border-2 border-border bg-card p-6">
          {step === 1 && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name">
                  <Input value={form.full_name} maxLength={100} onChange={(e) => set("full_name", e.target.value)} />
                </Field>
                <Field label="Email">
                  <Input
                    value={form.email}
                    maxLength={255}
                    readOnly={Boolean(user?.email)}
                    disabled={Boolean(user?.email)}
                    onChange={(e) => set("email", e.target.value)}
                  />
                  {user?.email ? (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Linked to your account. Change it in Settings if needed.
                    </p>
                  ) : null}
                </Field>
                <Field label="Country">
                  <Select
                    value={form.country}
                    onValueChange={(v) => setForm((f) => ({ ...f, country: v, region: "", city: "" }))}
                  >
                    <SelectTrigger className="rounded-none border-2">
                      <SelectValue placeholder="Country" />
                    </SelectTrigger>
                    <SelectContent>
                      {countryOptions.map((o) => (
                        <SelectItem key={o} value={o}>{o}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label="State / region">
                  <GeoSuggestInput
                    kind="region"
                    country={form.country}
                    value={form.region}
                    onChange={(v) => setForm((f) => ({ ...f, region: v, city: "" }))}
                    placeholder="State / region"
                  />
                </Field>
                <Field label="City">
                  <GeoSuggestInput
                    kind="city"
                    country={form.country}
                    region={form.region}
                    value={form.city}
                    onChange={(v) => set("city", v)}
                    placeholder="City"
                  />
                </Field>

              </div>


              <div>
                <Label className="font-pixel text-xs uppercase tracking-[0.14em]">Which track fits you</Label>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {TRACKS.map((t) => (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => set("track", t.key)}
                      className={`border-2 p-4 text-left transition-colors ${
                        form.track === t.key ? "border-accent bg-accent/10" : "border-border hover:border-accent/50"
                      }`}
                    >
                      <span className="font-pixel text-sm font-bold">{t.label}</span>
                      <span className="mt-1 block text-xs text-muted-foreground">{t.blurb}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label className="font-pixel text-xs uppercase tracking-wide">Community links</Label>
                <p className="mt-1 text-xs text-muted-foreground">
                  Just type your handle, we build the link for you. Fill in the ones you use.
                </p>
                <div className="mt-3 space-y-2">
                  {SOCIALS.map((s) => (
                    <div key={s.key} className="flex items-stretch border-2 border-border focus-within:border-accent">
                      <span className="flex shrink-0 items-center gap-2 border-r-2 border-border bg-muted px-3 text-xs text-muted-foreground">
                        <s.icon size={14} />
                        <span className="hidden sm:inline">{s.prefix}</span>
                      </span>
                      <Input
                        value={handles[s.key] ?? ""}
                        maxLength={120}
                        onChange={(e) => setHandles((h) => ({ ...h, [s.key]: e.target.value }))}
                        placeholder={s.placeholder}
                        className="rounded-none border-0 focus-visible:ring-0"
                      />
                    </div>
                  ))}
                </div>
              </div>


              <Field label="How many people can you reach today">
                <Input
                  value={form.community_size}
                  maxLength={40}
                  onChange={(e) => set("community_size", e.target.value)}
                  placeholder="For example: 300 in a Discord, 60 at a monthly meetup"
                />
              </Field>

              <div className="flex justify-end">
                <Button
                  disabled={!step1Ready}
                  onClick={() => setStep(2)}
                  className="rounded-none border-2 border-foreground bg-accent font-pixel text-accent-foreground"
                >
                  Continue
                </Button>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <p className="border-2 border-accent/40 bg-accent/10 p-3 text-xs text-muted-foreground">
                Both written answers need a real answer, at least {MIN_EVENT_IDEA} characters each. A
                couple of sentences is plenty.
              </p>
              <Field
                label="What is the first event you would host"
                hint={`At least ${MIN_EVENT_IDEA} characters`}
              >
                <Textarea
                  rows={4}
                  maxLength={1000}
                  value={form.first_event_idea}
                  onChange={(e) => set("first_event_idea", e.target.value)}
                  placeholder="Format, who comes, where, and what they walk away with"
                />
                <CharCount value={form.first_event_idea} min={MIN_EVENT_IDEA} />
              </Field>
              <Field label="Why SUMMON, and who do you help" hint={`At least ${MIN_WHY} characters`}>
                <Textarea
                  rows={4}
                  maxLength={1000}
                  value={form.why_summon}
                  onChange={(e) => set("why_summon", e.target.value)}
                  placeholder="Who you help today, and why this platform matters to them"
                />
                <CharCount value={form.why_summon} min={MIN_WHY} />
              </Field>
              <Field label="Time you can give each month">
                <Input
                  value={form.availability}
                  maxLength={80}
                  onChange={(e) => set("availability", e.target.value)}
                  placeholder="For example: one event plus a few hours of community time"
                />
              </Field>
              <div className="flex justify-between">
                <Button variant="outline" className="rounded-none border-2 font-pixel" onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button
                  disabled={!step2Ready}
                  onClick={() => setStep(3)}
                  className="rounded-none border-2 border-foreground bg-accent font-pixel text-accent-foreground"
                >
                  Continue
                </Button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <HeadshotUpload
                bucket="ambassador-uploads"
                value={form.headshot_url}
                onChange={(url) => set("headshot_url", url)}
              />
              <VideoIntroRecorder
                bucket="ambassador-uploads"
                value={form.video_url}
                onChange={(url) => set("video_url", url)}
                prompt="Say your name, your city or campus, the community you run, and the first event you want to host."
              />
              <div className="flex justify-between">
                <Button variant="outline" className="rounded-none border-2 font-pixel" onClick={() => setStep(2)}>
                  Back
                </Button>
                <Button
                  disabled={saving || !form.video_url || !form.headshot_url}
                  onClick={submit}
                  className="rounded-none border-2 border-foreground bg-accent font-pixel text-accent-foreground"
                >
                  {saving ? "Sending..." : "Send application"}
                </Button>
              </div>
            </>
          )}
        </div>
        </>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <Label className="font-pixel text-xs uppercase tracking-[0.14em]">{label}</Label>
        {hint ? <span className="text-xs text-muted-foreground">{hint}</span> : null}
      </div>
      <div className="mt-2">{children}</div>
    </div>
  );
}

function CharCount({ value, min }: { value: string; min: number }) {
  const len = value.trim().length;
  const ok = len >= min;
  return (
    <p className={`mt-1 text-xs ${ok ? "text-muted-foreground" : "text-accent"}`}>
      {ok ? `${len} characters` : `${len} of ${min} characters minimum`}
    </p>
  );
}
