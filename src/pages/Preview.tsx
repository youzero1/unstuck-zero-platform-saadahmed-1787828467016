import { Link } from "@/lib/router-compat";
import {
  ArrowLeft,
  ArrowRight,
  FileCheck2,
  Handshake,
  HelpCircle,
  Landmark,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const applicationSteps = [
  {
    title: "Step 1: Developer network pitch",
    copy: "The public application landing step with benefits, token framing, and the GitHub connect CTA.",
    href: "/dev-apply?preview=steps&step=1",
  },
  {
    title: "Step 2: Developer application",
    copy: "The form step for GitHub, profile links, specialties, location, availability, work sample, and consent.",
    href: "/dev-apply?preview=steps&step=2",
  },
  {
    title: "Step 3: Assessment",
    copy: "The challenge handoff step after an application is submitted.",
    href: "/dev-apply?preview=steps&step=3",
  },
  {
    title: "Step 4: Submitted",
    copy: "The post-submit confirmation state with review and sharing actions.",
    href: "/dev-apply?preview=steps&step=4",
  },
];

const publicPages = [
  {
    title: "Terms",
    copy: "General platform terms, work packs, audit logs, verification, payments, IP, and disputes.",
    href: "/terms",
    icon: FileCheck2,
  },
  {
    title: "Privacy",
    copy: "Data practices for accounts, builder projects, developer applications, marketplace work records, and repo integrations.",
    href: "/privacy",
    icon: ShieldCheck,
  },
  {
    title: "FAQ",
    copy: "Builder and developer answers in one place, including ownership, export, trust, pay, and vetting.",
    href: "/faq",
    icon: HelpCircle,
  },
  {
    title: "Trust",
    copy: "The trust layer: work packs, NDA/IP assignment, paid-work records, audit logs, verification receipts, and Git controls.",
    href: "/trust",
    icon: UserCheck,
  },
  {
    title: "Vision",
    copy: "The big thesis: Summon as the human infrastructure layer powering AI software.",
    href: "/vision",
    icon: Sparkles,
  },
  {
    title: "Partners",
    copy: "Partnerships for universities, government programs, accelerators, studios, agencies, and platforms.",
    href: "/partners",
    icon: Landmark,
  },
  {
    title: "Partnership Form",
    copy: "Dedicated partner intake for universities, government programs, accelerators, studios, agencies, and platforms.",
    href: "/partners/apply",
    icon: Handshake,
  },
];

const Preview = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-6 py-12 md:py-16">
        <Link to="/" className="mb-10 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft size={16} />
          Back to Home
        </Link>

        <section className="max-w-3xl">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-accent">Preview index</p>
          <h1 className="font-pixel text-4xl font-bold leading-tight md:text-6xl">
            Review the whole public surface.
          </h1>
          <p className="mt-5 text-lg leading-8 text-muted-foreground">
            Use this page to check every new public trust page and every developer application state without needing to submit a real application.
          </p>
        </section>

        <section className="mt-12">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <h2 className="font-pixel text-2xl font-bold">Developer Application Steps</h2>
              <p className="mt-2 text-sm text-muted-foreground">Each link opens the same flow in preview mode with a step switcher at the top.</p>
            </div>
            <Button asChild className="hidden rounded-full bg-accent text-white hover:opacity-90 sm:inline-flex">
              <Link to="/dev-apply?preview=steps&step=1">
                Start Preview <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {applicationSteps.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className="rounded-lg border border-border bg-card p-5 transition-colors hover:border-accent/50"
              >
                <p className="font-pixel text-lg font-bold">{item.title}</p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.copy}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-14">
          <h2 className="font-pixel text-2xl font-bold">Public Pages</h2>
          <p className="mt-2 text-sm text-muted-foreground">These are the pages builders, developers, and partners need before they trust the platform.</p>

          <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {publicPages.map(({ title, copy, href, icon: Icon }) => (
              <Link
                key={href}
                to={href}
                className="rounded-lg border border-border bg-card p-5 transition-colors hover:border-accent/50"
              >
                <Icon className="mb-4 h-5 w-5 text-accent" />
                <p className="font-pixel text-lg font-bold">{title}</p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{copy}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Preview;
