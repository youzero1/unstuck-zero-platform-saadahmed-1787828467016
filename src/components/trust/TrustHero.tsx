import { Link } from "@/lib/router-compat";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export default function TrustHero() {
  return (
    <section className="px-6 pb-4 pt-12 md:pt-16">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft size={16} />
          Back to Home
        </Link>

        <div className="max-w-3xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
            <ShieldCheck className="h-3.5 w-3.5" />
            How we keep it safe
          </div>
          <h1 className="font-pixel text-4xl font-bold leading-tight md:text-6xl">
            A real person helps you, and you get proof of exactly what happened.
          </h1>
        </div>
      </div>
    </section>
  );
}
