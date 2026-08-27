import { Link } from "@/lib/router-compat";
import { Link as RouteLink } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  GraduationCap,
  Handshake,
  Landmark,
  Network,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PARTNER_PROGRAMS } from "@/lib/partners/programs";

const ICONS = { GraduationCap, Landmark, Network, Building2 } as const;


const Partners = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-5xl px-6 py-16">
        <Link to="/" className="mb-10 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft size={16} />
          Back to Home
        </Link>

        <section className="max-w-3xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
            <Handshake className="h-3.5 w-3.5" />
            Partnerships
          </div>
          <h1 className="font-pixel text-4xl font-bold leading-tight md:text-6xl">
            Build the human infrastructure for AI work.
          </h1>
          <p className="mt-6 text-lg leading-8 text-muted-foreground">
            SUMMON partners with universities, government programs, accelerators, and platforms that want a cleaner way to move people into real AI software work.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button className="rounded-full bg-accent px-7 text-accent-foreground hover:bg-accent/90" asChild>
              <Link to="/partners/apply">
                Start a Partnership <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" className="rounded-full px-7" asChild>
              <Link to="/partner/join">I have a cohort code</Link>
            </Button>
          </div>

        </section>

        <section className="mt-16 grid gap-4 md:grid-cols-2">
          {PARTNER_PROGRAMS.map((item) => {
            const Icon = ICONS[item.icon];
            return (
              <RouteLink
                key={item.slug}
                to="/partners/$slug"
                params={{ slug: item.slug }}
                className="group rounded-lg border border-border bg-card p-5 transition-colors hover:border-accent/50"
              >
                <Icon className="mb-4 h-6 w-6 text-accent" />
                <h2 className="mb-2 text-lg font-semibold">{item.title}</h2>
                <p className="text-sm leading-6 text-muted-foreground">{item.cardCopy}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
                  How this partnership works
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </RouteLink>
            );
          })}
        </section>


        <section className="mt-16 rounded-lg border border-accent/30 bg-accent/10 p-6 md:p-8">
          <h2 className="mb-3 text-2xl font-bold">The opportunity is workforce infrastructure.</h2>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            AI makes it easy to start software. The bottleneck is finishing it responsibly. Partners get a structured path: vetting, scoped work packs, protected repos, payment records, and outcomes they can point to.
          </p>
        </section>
      </div>
    </div>
  );
};

export default Partners;
