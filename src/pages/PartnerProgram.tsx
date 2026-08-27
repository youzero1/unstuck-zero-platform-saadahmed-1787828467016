import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  GraduationCap,
  Landmark,
  Network,
  Quote,
} from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import PixelatedImage from "@/components/effects/PixelatedImage";
import { PARTNER_USE_CASES } from "@/lib/partners/useCases";
import type { PartnerProgram as Program } from "@/lib/partners/programs";

const ICONS = { GraduationCap, Landmark, Network, Building2 } as const;

interface PartnerProgramPageProps {
  program: Program;
}

export default function PartnerProgramPage({ program }: PartnerProgramPageProps) {
  const Icon = ICONS[program.icon];
  const [open, setOpen] = useState<string | null>(program.faqs[0]?.q ?? null);
  const story = PARTNER_USE_CASES[program.slug];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-4xl px-6 py-16">
        <Link
          to="/partners"
          className="mb-10 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft size={16} />
          All partnerships
        </Link>

        <header className="max-w-3xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
            <Icon className="h-3.5 w-3.5" />
            {program.eyebrow}
          </div>
          <h1 className="font-pixel text-3xl font-bold leading-tight md:text-5xl">{program.headline}</h1>
          <p className="mt-6 text-lg leading-8 text-muted-foreground">{program.intro}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button className="rounded-full bg-accent px-7 text-accent-foreground hover:bg-accent/90" asChild>
              <Link to="/partners/apply">
                Start a partnership <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" className="rounded-full px-7" asChild>
              <Link to="/partner/join">I have a cohort code</Link>
            </Button>
          </div>
        </header>

        {story && (
          <section className="mt-16">
            <div className="overflow-hidden rounded-xl border border-border bg-card">
              <div className="relative">
                <PixelatedImage
                  src={story.image}
                  alt={story.imageAlt}
                  className="h-56 w-full md:h-72"
                  resolution={110}
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <span className="inline-block rounded-full border border-accent/40 bg-background/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
                    {story.label}
                  </span>
                  <h2 className="mt-3 font-pixel text-xl font-bold md:text-2xl">{story.who}</h2>
                </div>
              </div>

              <div className="border-t border-border p-6 md:p-8">
                <p className="text-base leading-7 text-muted-foreground">{story.problem}</p>

                <ol className="mt-8 space-y-0">
                  {story.beats.map((beat, i) => (
                    <motion.li
                      key={beat.title}
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-60px" }}
                      transition={{ duration: 0.35, delay: Math.min(i * 0.05, 0.25) }}
                      className="relative grid gap-3 border-l border-border pb-7 pl-6 last:border-l-transparent last:pb-0 md:grid-cols-[6rem_1fr] md:gap-6"
                    >
                      <span className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 bg-accent" />
                      <span className="font-mono text-xs uppercase tracking-wider text-accent">{beat.when}</span>
                      <div>
                        <h3 className="text-base font-semibold">{beat.title}</h3>
                        <p className="mt-1 text-sm leading-6 text-muted-foreground">{beat.text}</p>
                      </div>
                    </motion.li>
                  ))}
                </ol>

                <div className="mt-8 grid gap-3 sm:grid-cols-3">
                  {story.results.map((r) => (
                    <div key={r.label} className="rounded-lg border border-border bg-background p-4">
                      <div className="font-pixel text-2xl font-bold text-accent">{r.value}</div>
                      <div className="mt-1 text-xs leading-5 text-muted-foreground">{r.label}</div>
                    </div>
                  ))}
                </div>

                <figure className="mt-8 flex gap-3 border-l-2 border-accent/50 pl-4">
                  <Quote className="mt-1 h-4 w-4 shrink-0 text-accent" />
                  <div>
                    <blockquote className="text-base leading-7 text-foreground/90">{story.quote.text}</blockquote>
                    <figcaption className="mt-2 text-xs uppercase tracking-wider text-muted-foreground">
                      {story.quote.by}
                    </figcaption>
                  </div>
                </figure>
              </div>
            </div>
          </section>
        )}

        <section className="mt-16">
          <h2 className="font-pixel text-xl font-bold">How it works</h2>
          <ol className="mt-6 space-y-4">
            {program.steps.map((step, i) => (
              <li key={step.title} className="flex gap-4 rounded-lg border border-border bg-card p-5">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-accent/40 bg-accent/10 font-mono text-xs text-accent">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-base font-semibold">{step.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-14 grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-border bg-card p-6">
            <h2 className="font-pixel text-lg font-bold">What you get</h2>
            <ul className="mt-4 space-y-2.5">
              {program.youGet.map((item) => (
                <li key={item} className="flex gap-2.5 text-sm leading-6 text-muted-foreground">
                  <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-accent" />
                  <span>{item}</span>
                </li>
              ))}
              <li className="flex gap-2.5 text-sm leading-6 text-muted-foreground">
                <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-accent" />
                <span>Every engagement is backed by signed records and audit receipts.</span>
              </li>
            </ul>
          </div>
          <div className="rounded-lg border border-border bg-card p-6">
            <h2 className="font-pixel text-lg font-bold">What we need from you</h2>
            <ul className="mt-4 space-y-2.5">
              {program.weNeed.map((item) => (
                <li key={item} className="flex gap-2.5 text-sm leading-6 text-muted-foreground">
                  <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-accent" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mt-14">
          <h2 className="font-pixel text-xl font-bold">Questions</h2>
          <div className="mt-6 divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
            {program.faqs.map((faq) => {
              const isOpen = open === faq.q;
              return (
                <div key={faq.q}>
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : faq.q)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="text-sm font-semibold">{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`}
                    />
                  </button>
                  {isOpen && <p className="px-5 pb-5 text-sm leading-6 text-muted-foreground">{faq.a}</p>}
                </div>
              );
            })}
          </div>
        </section>

        <section className="mt-14 rounded-lg border border-accent/30 bg-accent/10 p-6 md:p-8">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <p className="max-w-2xl text-sm leading-6 text-foreground/90">{program.outcome}</p>
            <Button className="shrink-0 rounded-full bg-accent px-7 text-accent-foreground hover:bg-accent/90" asChild>
              <Link to="/partners/apply">
                Start a partnership <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
