import { useMemo } from "react";
import { Link } from "@/lib/router-compat";
import { ArrowLeft, Award, Download, Lock } from "lucide-react";
import { BUILDER_TOTAL_LESSONS, BUILDER_TRACKS } from "@/lib/academy/builderCurriculum";
import { useBuilderAcademy } from "@/hooks/useBuilderAcademy";
import { useProfile } from "@/hooks/useProfile";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";

/**
 * Printable completion certificate for the Builder Academy. Progress lives in
 * local storage, so the page simply gates on the same count the academy uses.
 */
export default function BuilderCertificate() {
  const progress = useBuilderAcademy();
  const { data: profile } = useProfile();
  const { user } = useAuth();

  const name =
    (profile as { full_name?: string; display_name?: string } | null)?.full_name ||
    (profile as { display_name?: string } | null)?.display_name ||
    user?.email ||
    "Builder";

  const allDone = progress.completedCount >= BUILDER_TOTAL_LESSONS;

  const issued = useMemo(
    () =>
      new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }),
    []
  );

  if (!allDone) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-16 text-center sm:px-6">
        <Lock className="mx-auto h-8 w-8 text-muted-foreground" />
        <h1 className="mt-4 font-pixel text-2xl font-bold text-foreground">
          Your certificate is not ready yet
        </h1>
        <p className="mt-2 font-sans text-[15px] leading-7 text-muted-foreground">
          Finish all {BUILDER_TOTAL_LESSONS} lessons to unlock it. You are at{" "}
          {progress.completedCount} of {BUILDER_TOTAL_LESSONS}.
        </p>
        <Button asChild className="mt-6 rounded-full">
          <Link to="/academy/build">Back to the Academy</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <div className="print:hidden">
        <Link
          to="/academy/build"
          className="inline-flex items-center gap-2 font-sans text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Builder Academy
        </Link>
      </div>

      <div className="mt-6 rounded-2xl border-2 border-accent/40 bg-card p-8 sm:p-12">
        <div className="flex items-center justify-between gap-4">
          <span className="font-pixel text-sm font-bold uppercase tracking-[0.2em] text-accent">
            SUMMON
          </span>
          <Award className="h-6 w-6 text-accent" />
        </div>

        <p className="mt-10 font-sans text-xs uppercase tracking-[0.22em] text-muted-foreground">
          Certificate of completion
        </p>
        <h1 className="mt-4 font-pixel text-3xl font-bold leading-tight text-foreground sm:text-4xl">
          Builder Academy
        </h1>

        <p className="mt-8 font-sans text-sm text-muted-foreground">Awarded to</p>
        <p className="mt-1 font-pixel text-2xl font-bold text-foreground sm:text-3xl">{name}</p>

        <p className="mt-8 max-w-xl font-sans text-[15px] leading-7 text-foreground/80">
          For completing all {BUILDER_TRACKS.length} tracks and {BUILDER_TOTAL_LESSONS} lessons on
          building with AI, knowing what good looks like, and knowing when to summon a human.
        </p>

        <div className="mt-10 grid gap-6 border-t border-border pt-6 sm:grid-cols-3">
          <div>
            <p className="font-sans text-xs uppercase tracking-[0.16em] text-muted-foreground">
              Issued
            </p>
            <p className="mt-1 font-sans text-sm text-foreground">{issued}</p>
          </div>
          <div>
            <p className="font-sans text-xs uppercase tracking-[0.16em] text-muted-foreground">
              Lessons
            </p>
            <p className="mt-1 font-sans text-sm text-foreground">
              {BUILDER_TOTAL_LESSONS} of {BUILDER_TOTAL_LESSONS}
            </p>
          </div>
          <div>
            <p className="font-sans text-xs uppercase tracking-[0.16em] text-muted-foreground">
              Credits banked
            </p>
            <p className="mt-1 font-sans text-sm text-foreground">
              Free credits
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3 print:hidden">
        <Button className="rounded-full" onClick={() => window.print()}>
          <Download className="mr-2 h-4 w-4" />
          Save or print
        </Button>
        <Button asChild variant="outline" className="rounded-full">
          <Link to="/academy">Try the Developer Academy</Link>
        </Button>
      </div>
    </div>
  );
}
