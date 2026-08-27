import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "@/lib/router-compat";
import { ArrowRight, Building2, ChevronDown, Globe2, Heart, MapPin, Search, Timer, Users, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { OPENINGS, TEAMS, BENCH_COUNTRIES, type Opening } from "@/lib/careers/openings";
import { BENEFITS, UNSTUCK_FAMILY } from "@/lib/careers/culture";
import unstuckLabsLogo from "@/assets/unstuck-labs-pixel.png.asset.json";
import PublicNav from "@/components/PublicNav";

const TeamGalaxyGallery = lazy(() => import("@/components/ui/3d-image-gallery"));

function GalaxyBackdrop({
  className,
  interactiveOnTouch,
  showLabel,
}: {
  className?: string;
  interactiveOnTouch?: boolean;
  showLabel?: boolean;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return (
    <div className={cn("z-0", className)}>
      {/* Mobile mask: extend behind the transparent nav, keep faces fully visible to the bottom edge */}
      <div
        className="absolute inset-0 md:hidden"
        style={{
          WebkitMaskImage:
            "linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, black 10%, black 100%)",
          maskImage:
            "linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, black 10%, black 100%)",
        }}
      >
        <Suspense fallback={null}>
          <TeamGalaxyGallery variant="background" interactiveOnTouch={interactiveOnTouch} offsetY={-2} showLabel={showLabel} />
        </Suspense>
      </div>
      {/* Desktop mask: extend behind the transparent nav, keep faces fully visible to the bottom edge */}
      <div
        className="absolute inset-0 hidden md:block"
        style={{
          WebkitMaskImage:
            "linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, black 10%, black 100%)",
          maskImage:
            "linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, black 10%, black 100%)",
        }}
      >
        <Suspense fallback={null}>
          <TeamGalaxyGallery variant="background" interactiveOnTouch={interactiveOnTouch} spreadY={3.4} offsetY={-1} showLabel={showLabel} />
        </Suspense>
      </div>
      {/* Soft dissolve into the page background so the galaxy floats rather than getting boxed in */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[14vh] bg-gradient-to-t from-background to-transparent"
        aria-hidden="true"
      />
    </div>

  );
}



const WORKPLACES = ["Remote", "Hybrid", "In person"] as const;


function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "border px-3 py-1.5 text-xs font-medium uppercase tracking-[0.08em] transition-colors rounded-xs",
        active
          ? "border-accent bg-accent text-accent-foreground"
          : "border-border bg-card/60 text-muted-foreground hover:border-accent/60 hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

function OpeningRow({ role }: { role: Opening }) {
  const [open, setOpen] = useState(false);
  const external = role.applyTo.startsWith("mailto:");

  return (
    <div className="border border-border bg-card/60 transition-colors hover:border-accent/50">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-start gap-4 p-4 text-left md:p-5"
        aria-expanded={open}
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-pixel text-base md:text-lg">{role.title}</h3>
            {role.hot ? (
              <span className="border border-accent/50 bg-accent/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-accent">
                Hiring fast
              </span>
            ) : null}
          </div>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{role.blurb}</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" /> {role.location}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Timer className="h-3.5 w-3.5" /> {role.type}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Wallet className="h-3.5 w-3.5" /> {role.pay}
            </span>
          </div>
        </div>
        <ChevronDown
          className={cn(
            "mt-1 h-5 w-5 shrink-0 text-muted-foreground transition-transform",
            open && "rotate-180 text-accent",
          )}
        />
      </button>

      {open ? (
        <div className="border-t border-border/70 p-4 md:p-5">
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <p className="font-pixel text-xs uppercase tracking-[0.14em] text-accent">What you do</p>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                {role.youWill.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-accent" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-pixel text-xs uppercase tracking-[0.14em] text-accent">What we look for</p>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                {role.youAre.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-foreground/40" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="mt-5">
            <Button asChild className="rounded-full bg-accent text-accent-foreground hover:bg-accent/90">
              {external ? (
                <a href={role.applyTo}>
                  Apply for this role <ArrowRight className="ml-1 h-4 w-4" />
                </a>
              ) : (
                <Link to={role.applyTo}>
                  Apply for this role <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              )}
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function Careers() {
  const [team, setTeam] = useState<string>("All");
  const [workplace, setWorkplace] = useState<string>("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return OPENINGS.filter((role) => {
      if (team !== "All" && role.team !== team) return false;
      if (workplace !== "All" && role.workplace !== workplace) return false;
      if (!q) return true;
      return (
        role.title.toLowerCase().includes(q) ||
        role.blurb.toLowerCase().includes(q) ||
        role.location.toLowerCase().includes(q) ||
        role.youAre.join(" ").toLowerCase().includes(q)
      );
    });
  }, [team, workplace, query]);

  const counts = useMemo(() => {
    const byTeam: Record<string, number> = {};
    for (const role of OPENINGS) byTeam[role.team] = (byTeam[role.team] ?? 0) + 1;
    return byTeam;
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <PublicNav />
      {/* Hero over the team galaxy */}
      <section className="relative flex min-h-svh flex-col px-4 pb-10 md:px-6 md:pb-16 md:pt-20">
        <GalaxyBackdrop
          className="absolute inset-x-0 top-0 h-[52vh] md:h-[58vh]"
          interactiveOnTouch
          showLabel={false}
        />
        {/* Desktop overlay content anchored to the bottom of the viewport */}
        <div className="pointer-events-none relative z-10 mx-auto mt-auto hidden w-full max-w-[1000px] md:block">

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="font-pixel text-4xl font-bold leading-[1.05] md:text-6xl"
          >
            Come get <span className="text-accent">summoned.</span>
          </motion.h1>
          <div>
            <p className="mt-5 max-w-[560px] text-base leading-relaxed text-muted-foreground md:text-lg">
              We are building the human layer for AI software. That takes a small core team in
              Arlington VA and remote, and a very large bench of vetted developers, verifiers and
              support people spread across the planet.
            </p>
            <div className="pointer-events-auto mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg" className="rounded-full bg-accent text-accent-foreground hover:bg-accent/90">
                <a href="#openings">See all openings</a>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full backdrop-blur-sm">
                <Link to="/dev-apply">Join the dev bench</Link>
              </Button>
            </div>
            <div className="mt-8 grid grid-cols-3 gap-3 sm:grid-cols-3">
              {[
                ["Countries", `${BENCH_COUNTRIES.length}+`],
                ["Remote first", "Yes"],
                ["Bench seats", "Thousands"],
              ].map(([label, value]) => (
                <div key={label} className="border border-border bg-card/70 p-4 text-center backdrop-blur-sm">
                  <p className="font-pixel text-xl text-foreground">{value}</p>
                  <p className="mt-1 text-[11px] uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        {/* Mobile content anchors below the interactive gallery */}
        <div className="pointer-events-none relative z-10 mx-auto mt-auto flex w-full max-w-[1000px] flex-col md:hidden">
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="font-pixel text-4xl font-bold leading-[1.05]"
          >
            Come get <span className="text-accent">summoned.</span>
          </motion.h1>
          <div className="pointer-events-auto mt-5">
            <p className="max-w-[560px] text-base leading-relaxed text-muted-foreground">
              We are building the human layer for AI software. That takes a small core team in
              Arlington VA and remote, and a very large bench of vetted developers, verifiers and
              support people spread across the planet.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button asChild size="lg" className="rounded-full bg-accent text-accent-foreground hover:bg-accent/90">
                <a href="#openings">See all openings</a>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full backdrop-blur-sm">
                <Link to="/dev-apply">Join the dev bench</Link>
              </Button>
            </div>
            <div className="mt-6 grid grid-cols-3 gap-3">
              {[
                ["Countries", `${BENCH_COUNTRIES.length}+`],
                ["Remote first", "Yes"],
                ["Bench seats", "Thousands"],
              ].map(([label, value]) => (
                <div key={label} className="border border-border bg-card/70 p-4 text-center backdrop-blur-sm">
                  <p className="font-pixel text-xl text-foreground">{value}</p>
                  <p className="mt-1 text-[11px] uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>


      {/* Two ways to join */}
      <section className="px-4 py-10 md:px-6 md:py-14">
        <div className="mx-auto grid max-w-[1000px] gap-5 md:grid-cols-2">
          <div className="border-2 border-border bg-card/60 p-6">
            <p className="font-pixel text-xs uppercase tracking-[0.14em] text-accent">Track one</p>
            <h2 className="mt-2 font-pixel text-2xl">Join the core team</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Salaried roles with equity. Engineering, design, support and partnerships. Hybrid at
              our Arlington VA office, or fully remote depending on the role.
            </p>
          </div>
          <div className="border-2 border-accent/40 bg-accent/5 p-6">
            <p className="font-pixel text-xs uppercase tracking-[0.14em] text-accent">Track two</p>
            <h2 className="mt-2 font-pixel text-2xl">Join the Summon dev bench</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              You answer summons when you want, get paid per outcome. Open worldwide, thousands of seats.
            </p>
          </div>
        </div>
      </section>

      {/* Motto */}
      <section className="px-4 py-10 md:px-6 md:py-14">
        <div className="mx-auto max-w-[860px] border-2 border-accent/40 bg-accent/5 px-6 py-10 text-center md:px-10 md:py-14">
          <h2 className="font-pixel text-3xl leading-tight md:text-5xl">
            Work hard, play hard, <span className="text-accent">no theatre</span>
          </h2>
          <p className="mx-auto mt-5 max-w-[660px] text-sm leading-relaxed text-muted-foreground md:text-base">
            We move quickly because builders are stuck right now, not next sprint. We also close the
            laptop, go outside, and take the offsite seriously. Both halves are the job.
          </p>
        </div>
      </section>

      {/* Benefits */}
      <section className="px-4 py-10 md:px-6 md:py-14">
        <div className="mx-auto max-w-[1000px]">
          <div className="flex items-center gap-2">
            <Heart className="h-4 w-4 text-accent" />
            <p className="font-pixel text-xs uppercase tracking-[0.14em] text-accent">Benefits</p>
          </div>
          <h2 className="mt-3 font-pixel text-3xl md:text-4xl">The package</h2>
          <p className="mt-3 max-w-[660px] text-sm leading-relaxed text-muted-foreground">
            Full time roles get all of this. Bench and contract seats get paid per outcome with no
            deductions, plus Academy training and platform tooling at no cost.
          </p>
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            {BENEFITS.map((benefit) => (
              <div key={benefit.label} className="flex items-center gap-3 border border-border bg-card/50 p-4">
                <span className="h-2 w-2 shrink-0 bg-accent" />
                <p className="font-medium">{benefit.label}</p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Arlington HQ + Unstuck Labs family */}
      <section className="px-4 py-10 md:px-6 md:py-16">
        <div className="mx-auto grid max-w-[1000px] gap-5 md:grid-cols-2">
          <div className="border-2 border-border bg-card/60 p-6 md:p-8">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-accent" />
              <p className="font-pixel text-xs uppercase tracking-[0.14em] text-accent">Home base</p>
            </div>
            <h2 className="mt-3 font-pixel text-2xl md:text-3xl">Arlington, Virginia</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Our office sits one Metro stop from Washington DC, with the river on one
              side and every agency, university and accelerator we partner with on the other. Hybrid
              roles are in four days a week. The rest of the company is spread across the planet and
              we design every meeting around that.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {["Arlington, VA", "One stop from DC", "Dog friendly", "Arcade cabinet", "Rooftop lunches"].map((tag) => (
                <span key={tag} className="border border-border bg-background/70 px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="border-2 border-accent/40 bg-accent/5 p-6 md:p-8">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-accent" />
              <p className="font-pixel text-xs uppercase tracking-[0.14em] text-accent">Three legs, one studio</p>
            </div>
            <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="font-pixel text-2xl md:text-3xl">The Unstuck Labs family</h2>
              <img
                src={unstuckLabsLogo.url}
                alt="Unstuck Labs logo"
                style={{ imageRendering: "pixelated" }}
                className="h-12 w-auto shrink-0 object-contain sm:h-16"
                loading="lazy"
              />
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Unstuck Labs is built around three divisions. Summon was born inside the start studio, and joining Summon means access to the whole family: shared offsites, internal mobility and mentors who have shipped across every leg.
            </p>
            <div className="mt-5 space-y-3">
              {UNSTUCK_FAMILY.map((item) => (
                <div key={item.name} className="border border-border bg-background/60 p-4">
                  <p className="font-pixel text-sm">{item.name}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.what}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>


      {/* Openings */}
      <section id="openings" className="scroll-mt-24 px-4 py-8 md:px-6 md:py-12">
        <div className="mx-auto max-w-[1000px]">
          <h2 className="font-pixel text-3xl md:text-4xl">Open positions</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Filter by team or where you want to work. Click a role to see the detail.
          </p>

          <div className="mt-6 space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search roles, skills or places"
                aria-label="Search openings"
                className="w-full border border-border bg-card/60 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-accent"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <Chip active={team === "All"} onClick={() => setTeam("All")}>
                All teams ({OPENINGS.length})
              </Chip>
              {TEAMS.map((t) => (
                <Chip key={t} active={team === t} onClick={() => setTeam(t)}>
                  {t} ({counts[t] ?? 0})
                </Chip>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <Chip active={workplace === "All"} onClick={() => setWorkplace("All")}>
                Anywhere
              </Chip>
              {WORKPLACES.map((w) => (
                <Chip key={w} active={workplace === w} onClick={() => setWorkplace(w)}>
                  {w}
                </Chip>
              ))}
            </div>
          </div>

          <div className="mt-8 space-y-3">
            {filtered.map((role) => (
              <OpeningRow key={role.id} role={role} />
            ))}
            {filtered.length === 0 ? (
              <div className="border border-dashed border-border p-10 text-center">
                <p className="font-pixel text-lg">Nothing matches that yet</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Clear the filters, or send us a note anyway. We hire people who write good emails.
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      

      {/* Bench map strip */}
      <section className="px-4 py-12 md:px-6 md:py-16">
        <div className="mx-auto max-w-[1000px] border-2 border-border bg-card/50 p-6 md:p-8">
          <div className="flex items-center gap-2">
            <Globe2 className="h-4 w-4 text-accent" />
            <p className="font-pixel text-xs uppercase tracking-[0.14em] text-accent">Open to everyone</p>
          </div>
          <h2 className="mt-3 font-pixel text-2xl md:text-3xl">We hire from everywhere</h2>
          <p className="mt-3 max-w-[640px] text-sm leading-relaxed text-muted-foreground">
            Anyone can join our team, from any around the world.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {BENCH_COUNTRIES.map((c) => (
              <span
                key={c}
                className="border border-border bg-background/70 px-2.5 py-1 font-mono text-[11px] text-muted-foreground"
              >
                {c}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* How hiring works */}
      <section className="px-4 py-10 md:px-6 md:py-14">
        <div className="mx-auto max-w-[1000px]">
          <h2 className="font-pixel text-3xl md:text-4xl">How hiring works here</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-4">
            {[
              ["01", "You apply on video", "Ten minutes in your browser. A few recorded answers, your links, a resume if you have one. Retake as often as you like."],
              ["02", "We reply", "We are collecting early applications now and review every one. You will hear back from a human with a yes, a no, or a follow-up question."],
              ["03", "You do the real thing", "A short live session where you walk through real work with us."],
              ["04", "Decision", "One conversation with the team, then an answer. We move as fast as the process allows."],
            ].map(([step, title, body]) => (
              <div key={step} className="border border-border bg-card/60 p-5">
                <p className="font-pixel text-2xl text-accent">{step}</p>
                <p className="mt-2 font-medium">{title}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="px-4 py-14 md:px-6 md:py-20">
        <div className="mx-auto max-w-[760px] border-2 border-accent/40 bg-accent/5 p-8 text-center md:p-12">
          <h2 className="font-pixel text-3xl md:text-4xl">Do not see your role?</h2>
          <p className="mx-auto mt-3 max-w-[520px] text-sm leading-relaxed text-muted-foreground md:text-base">
            Tell us what you would own and why it matters. We have hired people who invented their
            own job description more than once.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="rounded-full bg-accent text-accent-foreground hover:bg-accent/90">
              <a href="mailto:careers@summonadev.com?subject=Open%20application">Email us your pitch</a>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-full">
              <Link to="/dev-apply">Join the dev bench</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
