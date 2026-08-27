import { Link } from "@/lib/router-compat";
import AmbassadorApplyCta from "@/components/ambassador/AmbassadorApplyCta";
import PublicNav from "@/components/PublicNav";
import { Button } from "@/components/ui/button";
import { useAmbassadorWall } from "@/hooks/useAmbassador";
import { tierLabel, TRACKS } from "@/lib/ambassadorProgram";
import { MapPin, Trophy } from "lucide-react";

export default function AmbassadorWall() {
  const { data: ambassadors = [], isLoading } = useAmbassadorWall();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <PublicNav />
      <div className="mx-auto max-w-5xl px-6 pb-24 pt-28">
        <span className="font-pixel text-xs uppercase tracking-[0.18em] text-accent">Recognition</span>
        <h1 className="mt-2 font-pixel text-3xl font-bold md:text-5xl">The Ambassador Wall</h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          The people running SUMMON in their city, campus, field, and classroom. Ranked by the work they
          put in: events hosted, builders helped, projects shipped.
        </p>

        {isLoading && <p className="mt-10 font-pixel text-sm text-muted-foreground">Loading...</p>}

        {!isLoading && ambassadors.length === 0 && (
          <div className="mt-10 border-2 border-dashed border-border p-8 text-center">
            <p className="text-muted-foreground">
              The first class of ambassadors is being selected right now.
            </p>
            <AmbassadorApplyCta className="mt-5" />
          </div>
        )}

        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {ambassadors.map((a, i) => (
            <Link
              key={a.id}
              to={`/a/${a.handle}`}
              className="border-2 border-border bg-card p-5 shadow-[4px_4px_0_0_hsl(var(--border))] transition-colors hover:border-accent/60"
            >
              <div className="flex items-center justify-between">
                <span className="font-pixel text-xs uppercase tracking-[0.14em] text-accent">
                  #{i + 1} {tierLabel(a.tier)}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-xs text-muted-foreground">
                  <Trophy size={12} /> {a.points}
                </span>
              </div>
              <div className="mt-3 flex items-center gap-3">
                {a.avatar_url && (
                  <img
                    src={a.avatar_url}
                    alt={`${a.display_name}, SUMMON ambassador`}
                    className="h-12 w-12 shrink-0 border-2 border-border object-cover"
                  />
                )}
                <h2 className="font-pixel text-lg font-bold">{a.display_name}</h2>
              </div>
              <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin size={12} /> {a.city || "Remote"}
                {a.country ? `, ${a.country}` : ""}
              </p>
              <p className="mt-3 border-t-2 border-dashed border-border pt-3 text-xs uppercase tracking-[0.12em] text-muted-foreground">
                {TRACKS.find((t) => t.key === a.track)?.label ?? "Ambassador"}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
