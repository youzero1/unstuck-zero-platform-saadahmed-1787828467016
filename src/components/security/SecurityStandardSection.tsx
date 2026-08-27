import { useState } from "react";
import { Link } from "@/lib/router-compat";
import { motion } from "framer-motion";
import { ArrowRight, ChevronDown, ShieldCheck } from "lucide-react";
import { SECURITY_DOMAINS, STANDARD_VERSION, TOTAL_CONTROLS } from "@/lib/security/standard";

export default function SecurityStandardSection() {
  const [openDomain, setOpenDomain] = useState<string | null>(null);

  return (
    <section className="px-6 py-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.5 }}
        className="mx-auto max-w-6xl rounded-lg border border-border bg-card p-6"
      >
        <div className="flex flex-col gap-5 md:flex-row md:items-start">
          <ShieldCheck className="h-8 w-8 shrink-0 text-accent" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
              {STANDARD_VERSION} · {TOTAL_CONTROLS} controls across {SECURITY_DOMAINS.length} domains
            </p>
            <h2 className="mt-2 text-2xl font-bold">The SUMMON Security Standard</h2>

            <div className="mt-6 space-y-2">
              {SECURITY_DOMAINS.map((domain) => {
                const open = openDomain === domain.id;
                return (
                  <div key={domain.id} className="rounded-md border border-border bg-background">
                    <button
                      type="button"
                      onClick={() => setOpenDomain(open ? null : domain.id)}
                      className="flex w-full items-center justify-between gap-4 p-4 text-left"
                    >
                      <span className="min-w-0">
                        <span className="mr-2 font-mono text-xs text-muted-foreground">{domain.id}</span>
                        <span className="text-sm font-semibold text-foreground">{domain.title}</span>
                        <span className="ml-2 text-xs text-muted-foreground">
                          {domain.controls.length} controls
                        </span>
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}
                      />
                    </button>
                    {open && (
                      <ul className="space-y-3 border-t border-border p-4">
                        {domain.controls.map((control) => (
                          <li key={control.id} className="text-sm leading-6">
                            <span className="mr-2 font-mono text-xs text-muted-foreground">{control.id}</span>
                            <span className="font-semibold text-foreground">{control.title}</span>
                            <p className="mt-1 text-muted-foreground">{control.meaning}</p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Link
                to="/certificate"
                className="inline-flex items-center gap-2 text-sm font-semibold text-accent hover:text-accent/80"
              >
                Look up a review certificate
                <ArrowRight className="h-4 w-4" />
              </Link>
              <p className="text-xs leading-5 text-muted-foreground">
                A certificate is a point-in-time human assessment, not a guarantee or compliance attestation.
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
