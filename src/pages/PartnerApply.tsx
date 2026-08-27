import { FormEvent, useState } from "react";
import { Link } from "@/lib/router-compat";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Handshake,
  Loader2,
  Mail,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/lib/supabaseClient";

const partnerTypes = [
  "University",
  "Government or civic program",
  "Accelerator",
  "Startup studio",
  "Agency",
  "Developer platform",
  "Workforce program",
  "Other",
];

const programSizes = [
  "Under 25 people",
  "25 to 100 people",
  "100 to 500 people",
  "500 plus people",
  "Not sure yet",
];

const PartnerApply = () => {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [role, setRole] = useState("");
  const [website, setWebsite] = useState("");
  const [partnerType, setPartnerType] = useState("");
  const [programSize, setProgramSize] = useState("");
  const [timeline, setTimeline] = useState("");
  const [useCase, setUseCase] = useState("");
  const [emailConsent, setEmailConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!fullName.trim() || !email.trim() || !organization.trim() || !partnerType || !useCase.trim()) {
      setError("Add your name, email, organization, partner type, and what you want to build together.");
      return;
    }

    if (!emailConsent) {
      setError("Confirm we can email you about the partnership request.");
      return;
    }

    const summary = [
      `Partner type: ${partnerType}`,
      programSize ? `Program size: ${programSize}` : "",
      timeline ? `Timeline: ${timeline.trim()}` : "",
      website ? `Website: ${website.trim()}` : "",
      `Goal: ${useCase.trim()}`,
    ]
      .filter(Boolean)
      .join("\n");

    setLoading(true);
    try {
      const { error: insertError } = await supabase.from("waitlist" as any).insert({
        email: email.trim().toLowerCase(),
        full_name: fullName.trim(),
        company: organization.trim(),
        role: role.trim() || null,
        audience_segment: "partnership",
        use_case: summary.slice(0, 500),
        source: "partners_apply",
        email_consent: true,
        email_consent_at: new Date().toISOString(),
      });

      if (insertError) {
        if (/duplicate key|waitlist_email/i.test(insertError.message || "")) {
          setSubmitted(true);
          return;
        }
        throw insertError;
      }

      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || "Could not submit the partnership request. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <Link to="/partners" className="mb-10 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft size={16} />
          Back to Partnerships
        </Link>

        <section className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              <Handshake className="h-3.5 w-3.5" />
              Partnership request
            </div>
            <h1 className="font-pixel text-4xl font-bold leading-tight md:text-6xl">
              Start a partnership with Summon.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
              Tell us what kind of organization you run, who you support, and where human developers could fit into your AI software work.
            </p>

            <div className="mt-8 grid gap-3">
              {[
                "Universities can route students and alumni into supervised work.",
                "Government and civic programs can support accountable software delivery.",
                "Accelerators, studios, and platforms can help builders finish what AI starts.",
              ].map((item) => (
                <div key={item} className="flex gap-3 rounded-lg border border-border bg-card p-4">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <p className="text-sm leading-6 text-muted-foreground">{item}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-5 shadow-[0_20px_80px_rgba(0,0,0,0.18)] md:p-6">
            {!submitted ? (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <h2 className="text-2xl font-bold">Partnership details</h2>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    This goes to the Summon team as a partner lead, separate from the builder waitlist.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-xs font-semibold text-muted-foreground">Your name</label>
                    <div className="relative">
                      <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input value={fullName} onChange={(event) => setFullName(event.target.value)} className="h-11 pl-10" required />
                    </div>
                  </div>
                  <div>
                    <label className="mb-2 block text-xs font-semibold text-muted-foreground">Work email</label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="h-11 pl-10" required />
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-xs font-semibold text-muted-foreground">Organization</label>
                    <div className="relative">
                      <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input value={organization} onChange={(event) => setOrganization(event.target.value)} className="h-11 pl-10" required />
                    </div>
                  </div>
                  <div>
                    <label className="mb-2 block text-xs font-semibold text-muted-foreground">Your role</label>
                    <Input value={role} onChange={(event) => setRole(event.target.value)} className="h-11" />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-xs font-semibold text-muted-foreground">Partner type</label>
                    <Select value={partnerType} onValueChange={setPartnerType}>
                      <SelectTrigger className="h-11">
                        <SelectValue placeholder="Choose one" />
                      </SelectTrigger>
                      <SelectContent>
                        {partnerTypes.map((type) => (
                          <SelectItem key={type} value={type}>{type}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="mb-2 block text-xs font-semibold text-muted-foreground">Program size</label>
                    <Select value={programSize} onValueChange={setProgramSize}>
                      <SelectTrigger className="h-11">
                        <SelectValue placeholder="Choose one" />
                      </SelectTrigger>
                      <SelectContent>
                        {programSizes.map((size) => (
                          <SelectItem key={size} value={size}>{size}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-xs font-semibold text-muted-foreground">Website</label>
                    <Input value={website} onChange={(event) => setWebsite(event.target.value)} className="h-11" placeholder="https://" />
                  </div>
                  <div>
                    <label className="mb-2 block text-xs font-semibold text-muted-foreground">Timeline</label>
                    <Input value={timeline} onChange={(event) => setTimeline(event.target.value)} className="h-11" placeholder="Now, this semester, Q1, etc." />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-muted-foreground">What should we build together?</label>
                  <Textarea
                    value={useCase}
                    onChange={(event) => setUseCase(event.target.value)}
                    className="min-h-[130px]"
                    placeholder="Example: We run a university entrepreneurship program and want vetted developers available when student teams hit AI build limits."
                    required
                  />
                </div>

                <label className="flex items-start gap-3 rounded-lg border border-border bg-background/60 p-4 text-left">
                  <Checkbox checked={emailConsent} onCheckedChange={(checked) => setEmailConsent(checked === true)} className="mt-0.5" />
                  <span className="text-xs leading-6 text-muted-foreground">
                    I agree to receive emails from Summon about this partnership request and related partner opportunities.
                  </span>
                </label>

                {error && <p className="text-sm text-red-400">{error}</p>}

                <Button type="submit" disabled={loading} className="w-full rounded-full bg-accent text-accent-foreground hover:bg-accent/90">
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Sending
                    </>
                  ) : (
                    <>
                      Submit Partnership Request
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </form>
            ) : (
              <div className="flex min-h-[520px] flex-col items-center justify-center text-center">
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-lg border border-accent/30 bg-accent/10">
                  <ShieldCheck className="h-7 w-7 text-accent" />
                </div>
                <h2 className="text-3xl font-bold">Partnership request received.</h2>
                <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground">
                  We have the organization, contact, and program context. The next step is a real conversation about model, audience, timeline, and what success should look like.
                </p>
                <Button className="mt-8 rounded-full bg-accent text-accent-foreground hover:bg-accent/90" asChild>
                  <Link to="/partners">Back to Partnerships</Link>
                </Button>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default PartnerApply;
