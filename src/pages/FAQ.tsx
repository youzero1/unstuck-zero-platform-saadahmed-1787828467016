import { useEffect, useMemo, useState } from "react";
import { Link } from "@/lib/router-compat";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Code2,
  FileCheck2,
  GitPullRequest,
  HelpCircle,
  LockKeyhole,
  Search,
  ShieldCheck,
  ThumbsDown,
  ThumbsUp,
  Users,
  WalletCards,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import ReaderSurface from "@/components/reader/ReaderSurface";

type Audience = "builder" | "developer";

type Faq = {
  id: string;
  q: string;
  short: string;
  a: string[];
};

type FaqGroup = {
  id: string;
  title: string;
  blurb: string;
  items: Faq[];
};

const BUILDER_GROUPS: FaqGroup[] = [
  {
    id: "b-start",
    title: "Getting started",
    blurb: "What Summon actually is, and what happens the first time you use it.",
    items: [
      {
        id: "b-what",
        q: "What is Summon?",
        short: "An AI builder with real developers one click away.",
        a: [
          "You build with AI in the normal way: describe what you want, watch it get built, keep iterating. When the AI hits its limit, a bug it keeps re-breaking, an architecture call, a payment flow you do not want to guess at, you summon a vetted human developer into the same session.",
          "The developer sees your project, your files, and the exact problem. No repo hand-off, no scheduling call, no 40-minute context dump.",
        ],
      },
      {
        id: "b-code",
        q: "Do I need to know how to code?",
        short: "No. Describe the outcome, the human handles the craft.",
        a: [
          "You can go from idea to live app without reading a line of code. When a developer joins, you describe the outcome you want and they do the work.",
          "If you do read code, nothing is hidden: files, diffs, branches, and pull requests are all inspectable.",
        ],
      },
      {
        id: "b-when",
        q: "When should I summon a human instead of prompting again?",
        short: "After the second failed retry, or any time money or data is involved.",
        a: [
          "Rule of thumb: if the same prompt has failed twice, a third attempt usually costs more than a human does.",
          "The other trigger is stakes. Auth, payments, permissions, data migrations, and anything about to be seen by real users are worth a human pass even when the AI seems confident.",
        ],
      },
    ],
  },
  {
    id: "b-money",
    title: "Pricing and payment",
    blurb: "Fixed prices per outcome. No hourly clock, no surprise invoice.",
    items: [
      {
        id: "b-price",
        q: "How much does a human cost?",
        short: "From 90 tokens for a straight answer on your build, up to 7,490 tokens for a developer working with you on a bigger push.",
        a: [
          "Everything is priced in tokens, per outcome rather than per hour. Human Verify (90 tokens) gets you a plain-English answer on whether your app is safe to launch or what is broken. Tiny Fix (390 tokens) is one small, obvious change. Bug Fix (990 tokens) is one real bug tracked down and closed. Feature Finish (2,990 tokens) is one unfinished feature taken to done. Guided Sprint (7,490 tokens) is a developer alongside you for a bigger push.",
          "You see the token price before you summon anyone, and it does not move while the job runs.",
        ],
      },
      {
        id: "b-scope",
        q: "What stops the job from ballooning?",
        short: "Scope lock: one issue, one file or flow.",
        a: [
          "Every job is scope-locked to the thing you asked for. If a new feature request appears mid-job, it becomes a new summon rather than silent extra work at a higher price.",
          "If the acceptance criteria pass and you stay quiet, the job auto-approves after 24 hours. Nothing sits in limbo waiting on you.",
        ],
      },
      {
        id: "b-bad",
        q: "What if the work is not good?",
        short: "Request revisions. The whole exchange is on the record.",
        a: [
          "You can request revisions against the acceptance criteria that were agreed before work started. Approvals, revision requests, and disputes are all recorded in the work pack.",
          "That record is the point: disagreement gets reviewed against written scope instead of relitigated in a chat thread.",
        ],
      },
    ],
  },
  {
    id: "b-trust",
    title: "Trust, ownership, and safety",
    blurb: "Who owns what, who can see what, and how it is proven.",
    items: [
      {
        id: "b-own",
        q: "Who owns the work?",
        short: "You do, assignment is part of the work pack.",
        a: [
          "You own the paid deliverables described in the accepted work pack, subject to the Terms and Developer Agreement. IP assignment is signed by the developer as part of accepting the job, not bolted on afterwards.",
          "Scope, approval, payment, and assignment all live in the same record so ownership is never inferred from memory.",
        ],
      },
      {
        id: "b-nda",
        q: "How is my code and idea protected?",
        short: "NDA plus scoped, revocable repository access.",
        a: [
          "Developers accept confidentiality terms before they can see the project. Access follows normal Git patterns, forks, branches, pull requests, so it can be scoped and revoked.",
          "Every meaningful event is written to a hash-chained audit log, which means the history cannot be quietly edited later.",
        ],
      },
      {
        id: "b-review",
        q: "Can I review changes before they go live?",
        short: "Yes. Nothing paid becomes final without your approval.",
        a: [
          "Work arrives as inspectable changes: diffs, pull requests, and commit references, with an explicit approval step.",
          "If you would rather just see the result, you can, but the detail is always there if you want it.",
        ],
      },
      {
        id: "b-verify",
        q: "Is verification public? Does that expose my project?",
        short: "It proves the record exists without revealing the contents.",
        a: [
          "A verification receipt proves a work pack existed and was accepted at a point in time. It does not publish source code, credentials, messages, payment details, or business logic.",
          "Think of it as a notarized stamp rather than an open window.",
        ],
      },
      {
        id: "b-export",
        q: "Can I take my project and leave?",
        short: "Yes. Export your code and assets whenever you want.",
        a: [
          "You can export your code and project assets. No serious builder wants their app trapped in someone else's box, and we are not going to be that box.",
        ],
      },
    ],
  },
];

const DEVELOPER_GROUPS: FaqGroup[] = [
  {
    id: "d-join",
    title: "Joining the network",
    blurb: "Who gets in, and what the bar actually is.",
    items: [
      {
        id: "d-who",
        q: "Who should apply?",
        short: "Developers who can land in unfamiliar code and ship calmly.",
        a: [
          "The work rewards people who can read a codebase they did not write, diagnose fast, and communicate plainly under a little pressure.",
          "React, TypeScript, Supabase and general backend, mobile, DevOps, and AI-generated-code debugging are the most in-demand skills right now.",
        ],
      },
      {
        id: "d-vet",
        q: "How is vetting done?",
        short: "Verified identity, real code evidence, and a live challenge.",
        a: [
          "Vetting combines GitHub and auth verification, evidence of shipped work, application answers, and a practical challenge scored on correctness and judgment.",
          "A polished portfolio helps less than you would think. Trust, clarity, and delivery are what get scored.",
        ],
      },
      {
        id: "d-academy",
        q: "Is training required?",
        short: "Never required to work. It ranks you higher and pays more.",
        a: [
          "The Academy covers the platform, the Trust Layer, session craft, and the Summon Security Standard. You can take jobs without finishing it.",
          "Completing the track for a job type ranks you higher in matching for that type and unlocks a payout multiplier on those sessions.",
        ],
      },
    ],
  },
  {
    id: "d-pay",
    title: "Getting paid",
    blurb: "What lands in your account, and what moves it up.",
    items: [
      {
        id: "d-payout",
        q: "How much do I earn per job?",
        short: "A base share of the job's tokens, with a guaranteed floor.",
        a: [
          "You earn a share of the job's tokens based on your tier, and every rung has a minimum token floor. If the base share lands under that floor, the platform tops you up out of its own margin, the client price never changes.",
          "You see the exact take-home, the expected time range, and the effective tokens-per-hour before you accept anything.",
        ],
      },
      {
        id: "d-bonus",
        q: "How do I earn more on the same job?",
        short: "Training, rating, fast response, and zero revisions.",
        a: [
          "Bonuses stack on top of your base share: finishing the Academy track for that job type, holding a rolling 30-day rating of 4.8 or higher, replying within five minutes of accepting, and closing without a revision request.",
          "Every bonus is funded by something that lowers our cost to serve, which is why it comes out of platform margin rather than the client's pocket.",
        ],
      },
      {
        id: "d-queue",
        q: "Why do some jobs open to me later than others?",
        short: "Ranked broadcasting. Top-matched developers get first look.",
        a: [
          "Jobs are offered in waves: the strongest matches first, then a wider group, then the open queue. Ranking uses tier, Academy completion, stack fit, and reliability.",
          "If a job is in an earlier wave you can still see it and the countdown until it opens to you.",
        ],
      },
    ],
  },
  {
    id: "d-work",
    title: "Doing the work",
    blurb: "Terms, tooling, and what follows you afterwards.",
    items: [
      {
        id: "d-terms",
        q: "What am I signing when I accept a job?",
        short: "An NDA, IP assignment, and the accepted scope, all versioned.",
        a: [
          "Accepting a job means reading and signing the work pack: confidentiality, IP assignment, and the specific scope and acceptance criteria for that session. Clauses are versioned and the signed set is sealed with a terms hash.",
          "That protects you too. Scope creep is a new job, not an argument.",
        ],
      },
      {
        id: "d-git",
        q: "Can I use my own Git workflow?",
        short: "Yes, forks, branches, pull requests, normal review.",
        a: [
          "The platform is built around ordinary Git patterns rather than a proprietary editor lock-in. Exact access depends on the integration and the project owner's settings.",
        ],
      },
      {
        id: "d-record",
        q: "Does my work record follow me?",
        short: "Yes. Completed work and reliability are portable signals.",
        a: [
          "Completed engagements, reliability, ratings, and certifications build a verifiable record inside the marketplace, which feeds directly back into matching and pay.",
          "Good developers should get compounding returns for being good. That is the whole design.",
        ],
      },
    ],
  },
];

const TRUST_SIGNALS = [
  { icon: LockKeyhole, label: "NDA and IP assignment signed before any code is seen" },
  { icon: GitPullRequest, label: "Git forks, branches, pull requests, and review history" },
  { icon: FileCheck2, label: "Hash-chained audit log for scope, approvals, and payments" },
  { icon: Users, label: "Vetted humans available the moment AI hits its edge" },
];

const VOTE_KEY = "summon_faq_votes";

const useVotes = () => {
  const [votes, setVotes] = useState<Record<string, "up" | "down">>({});

  useEffect(() => {
    try {
      const raw = localStorage.getItem(VOTE_KEY);
      if (raw) setVotes(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);

  const vote = (id: string, value: "up" | "down") => {
    setVotes((prev) => {
      const next = { ...prev };
      if (next[id] === value) delete next[id];
      else next[id] = value;
      try {
        localStorage.setItem(VOTE_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  return { votes, vote };
};

const FaqItem = ({
  faq,
  open,
  onToggle,
  vote,
  onVote,
}: {
  faq: Faq;
  open: boolean;
  onToggle: () => void;
  vote?: "up" | "down";
  onVote: (value: "up" | "down") => void;
}) => (
  <article
    className={cn(
      "overflow-hidden rounded-xl border bg-card transition-colors",
      open ? "border-accent/40" : "border-border hover:border-accent/25",
    )}
  >
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      className="flex w-full items-start gap-4 px-5 py-4 text-left"
    >
      <div className="min-w-0 flex-1">
        <h3 className="font-sans text-[15px] font-semibold leading-6 text-foreground">{faq.q}</h3>
        <p className="mt-1 font-sans text-sm leading-6 text-muted-foreground">{faq.short}</p>
      </div>
      <ChevronDown
        className={cn(
          "mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200",
          open && "rotate-180 text-accent",
        )}
      />
    </button>

    {open && (
      <div className="animate-fade-in border-t border-border/70 px-5 pb-5 pt-4">
        <div className="space-y-3">
          {faq.a.map((para) => (
            <p key={para} className="font-sans text-[15px] leading-7 text-foreground/80">
              {para}
            </p>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-border/60 pt-4">
          <span className="font-sans text-xs text-muted-foreground">Was this helpful?</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Helpful"
              aria-pressed={vote === "up"}
              onClick={() => onVote("up")}
              className={cn(
                "inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors",
                vote === "up"
                  ? "border-accent bg-accent/15 text-accent"
                  : "border-border text-muted-foreground hover:border-accent/40 hover:text-foreground",
              )}
            >
              <ThumbsUp className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Not helpful"
              aria-pressed={vote === "down"}
              onClick={() => onVote("down")}
              className={cn(
                "inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors",
                vote === "down"
                  ? "border-destructive/60 bg-destructive/10 text-destructive"
                  : "border-border text-muted-foreground hover:border-accent/40 hover:text-foreground",
              )}
            >
              <ThumbsDown className="h-3.5 w-3.5" />
            </button>
          </div>
          {vote === "up" && <span className="font-sans text-xs text-accent">Noted, thank you.</span>}
          {vote === "down" && (
            <span className="font-sans text-xs text-muted-foreground">
              Noted. Tell us what is missing on the{" "}
              <Link to="/waitlist" className="text-accent underline underline-offset-2">
                contact form
              </Link>
              .
            </span>
          )}
        </div>
      </div>
    )}
  </article>
);

const FAQ = () => {
  const [audience, setAudience] = useState<Audience>("builder");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>("b-what");
  const { votes, vote } = useVotes();

  const groups = audience === "builder" ? BUILDER_GROUPS : DEVELOPER_GROUPS;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return groups;
    return groups
      .map((g) => ({
        ...g,
        items: g.items.filter(
          (i) =>
            i.q.toLowerCase().includes(q) ||
            i.short.toLowerCase().includes(q) ||
            i.a.join(" ").toLowerCase().includes(q),
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [groups, query]);

  const switchAudience = (next: Audience) => {
    setAudience(next);
    setOpenId(next === "builder" ? "b-what" : "d-who");
  };

  const totalCount = groups.reduce((n, g) => n + g.items.length, 0);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-5xl px-6 py-16">
        <Link
          to="/"
          className="mb-10 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft size={16} />
          Back to Home
        </Link>

        {/* Hero */}
        <section className="max-w-3xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
            <HelpCircle className="h-3.5 w-3.5" />
            FAQ
          </div>
          <h1 className="font-pixel text-4xl font-bold leading-tight md:text-6xl">
            Straight answers, no fine print.
          </h1>
          <p className="mt-6 text-lg leading-8 text-muted-foreground">
            Pick your side. Everything below is written the way we would explain it to a friend, and it matches what
            the product actually does today.
          </p>
        </section>

        {/* Audience toggle */}
        <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label="Choose your audience"
            className="inline-flex rounded-full border border-border bg-card p-1"
          >
            {([
              { id: "builder" as const, label: "I'm building", icon: WalletCards },
              { id: "developer" as const, label: "I'm a developer", icon: Code2 },
            ]).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                role="tab"
                aria-selected={audience === id}
                onClick={() => switchAudience(id)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-5 py-2 font-pixel text-sm font-bold transition-colors",
                  audience === id
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>

          <div className="relative sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${totalCount} answers`}
              className="w-full rounded-full border border-border bg-card py-2.5 pl-9 pr-4 font-sans text-sm text-foreground outline-hidden transition-colors placeholder:text-muted-foreground focus:border-accent/50"
            />
          </div>
        </div>

        {/* Groups */}
        <ReaderSurface className="mt-10" contentClassName="space-y-12">
          {filtered.map((group) => (
            <section key={group.id}>
              <div className="mb-1 flex items-baseline gap-3">
                <h2 className="font-pixel text-2xl font-bold text-foreground">{group.title}</h2>
                <span className="font-sans text-xs text-muted-foreground">{group.items.length}</span>
              </div>
              <p className="mb-5 font-sans text-sm leading-6 text-muted-foreground">{group.blurb}</p>
              <div className="space-y-3">
                {group.items.map((faq) => (
                  <FaqItem
                    key={faq.id}
                    faq={faq}
                    open={openId === faq.id}
                    onToggle={() => setOpenId(openId === faq.id ? null : faq.id)}
                    {...(votes[faq.id] !== undefined ? { vote: votes[faq.id] } : {})}
                    onVote={(v) => vote(faq.id, v)}
                  />
                ))}
              </div>
            </section>
          ))}

          {filtered.length === 0 && (
            <p className="rounded-xl border border-dashed border-border px-5 py-10 text-center font-sans text-sm text-muted-foreground">
              Nothing matches "{query}". Try a shorter phrase, or switch sides above.
            </p>
          )}
        </ReaderSurface>

        {/* Trust checklist */}
        <section className="mt-16 rounded-xl border border-border bg-card p-6">
          <div className="mb-5 flex items-center justify-between gap-4 border-b border-border pb-4">
            <div>
              <p className="font-pixel text-base font-bold">The trust checklist</p>
              <p className="mt-1 font-sans text-sm text-muted-foreground">
                What anyone should ask before letting a stranger near their repo.
              </p>
            </div>
            <ShieldCheck className="h-5 w-5 shrink-0 text-accent" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {TRUST_SIGNALS.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-start gap-3 rounded-lg border border-border/70 bg-background/60 px-4 py-3"
              >
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <span className="font-sans text-sm leading-6">{label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Closing CTA */}
        <section className="mt-10 rounded-xl border border-accent/30 bg-accent/10 p-6">
          <h2 className="font-pixel text-2xl font-bold">AI gets you started. Summon helps you finish.</h2>
          <p className="mt-2 max-w-2xl font-sans text-sm leading-7 text-muted-foreground">
            The builder gets momentum. The developer gets trusted, well-paid work. The project gets a record that holds
            up later.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button className="rounded-full bg-accent px-7 text-accent-foreground hover:bg-accent/90" asChild>
              <Link to="/waitlist">
                Join the Waitlist <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" className="rounded-full px-7" asChild>
              <Link to={audience === "builder" ? "/trust" : "/dev-apply"}>
                {audience === "builder" ? "Read the Trust Page" : "Apply as a Developer"}
              </Link>
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default FAQ;
