import { useState } from "react";
import { Link, useParams } from "@/lib/router-compat";
import PublicNav from "@/components/PublicNav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/lib/supabaseClient";
import { usePublicAmbassador, usePublicEvents } from "@/hooks/useAmbassador";
import { formatEventDate, tierLabel, TRACKS } from "@/lib/ambassadorProgram";
import { MapPin, CalendarDays, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AmbassadorPublic() {
  const { handle } = useParams<{ handle: string }>();
  const { data: ambassador, isLoading } = usePublicAmbassador(handle);
  const { data: events = [] } = usePublicEvents(ambassador?.id);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);
  const [saving, setSaving] = useState(false);

  const join = async () => {
    if (!EMAIL_RE.test(email.trim())) {
      toast.error("Enter a valid email address.");
      return;
    }
    setSaving(true);
    const { error } = await supabase.from("ambassador_members").insert({
      ambassador_id: ambassador!.id,
      email: email.trim().toLowerCase(),
      name: name.trim() || null,
      source: "profile",
    });
    setSaving(false);
    if (error && !error.message.includes("duplicate")) {
      toast.error(error.message);
      return;
    }
    setJoined(true);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <PublicNav />
        <p className="pt-32 text-center font-pixel text-sm text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!ambassador) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <PublicNav />
        <div className="mx-auto max-w-xl px-6 pt-32 text-center">
          <h1 className="font-pixel text-2xl font-bold">Ambassador not found</h1>
          <Button asChild className="mt-6 rounded-none border-2 font-pixel" variant="outline">
            <Link to="/ambassadors/wall">See all ambassadors</Link>
          </Button>
        </div>
      </div>
    );
  }

  const upcoming = events.filter((e) => new Date(e.starts_at) >= new Date());
  const past = events.filter((e) => new Date(e.starts_at) < new Date());

  return (
    <div className="min-h-screen bg-background text-foreground">
      <PublicNav />
      <div className="mx-auto max-w-4xl px-6 pb-24 pt-28">
        <div className="border-2 border-border bg-card p-6 shadow-[4px_4px_0_0_hsl(var(--border))]">
          <div className="flex flex-wrap items-start gap-5">
            {ambassador.avatar_url && (
              <img
                src={ambassador.avatar_url}
                alt={`${ambassador.display_name}, SUMMON ambassador`}
                className="h-28 w-28 shrink-0 border-2 border-border object-cover"
              />
            )}
            <div>
          <span className="font-pixel text-xs uppercase tracking-[0.18em] text-accent">
            SUMMON {tierLabel(ambassador.tier)} Ambassador
          </span>
          <h1 className="mt-2 font-pixel text-3xl font-bold md:text-4xl">{ambassador.display_name}</h1>
          <p className="mt-2 inline-flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin size={14} /> {ambassador.city || "Remote"}
            {ambassador.country ? `, ${ambassador.country}` : ""} ·{" "}
            {TRACKS.find((t) => t.key === ambassador.track)?.label ?? "Ambassador"}
          </p>
          {ambassador.bio && <p className="mt-4 leading-7 text-muted-foreground">{ambassador.bio}</p>}
            </div>
          </div>
        </div>

        <section className="mt-10">
          <h2 className="font-pixel text-xl font-bold">Upcoming events</h2>
          {upcoming.length === 0 && (
            <p className="mt-3 text-sm text-muted-foreground">
              Nothing on the calendar right now. Join the list below and you will hear first.
            </p>
          )}
          <div className="mt-4 grid gap-3">
            {upcoming.map((e) => (
              <Link
                key={e.id}
                to={`/e/${e.slug}`}
                className="flex items-center justify-between border-2 border-border bg-card p-4 transition-colors hover:border-accent/60"
              >
                <div>
                  <p className="font-pixel text-base font-bold">{e.title}</p>
                  <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <CalendarDays size={12} /> {formatEventDate(e.starts_at, e.timezone)}
                    {e.venue ? ` · ${e.venue}` : e.location_type === "online" ? " · Online" : ""}
                  </p>
                </div>
                <span className="font-pixel text-xs uppercase tracking-[0.14em] text-accent">RSVP</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-10 border-2 border-accent/40 bg-accent/10 p-6">
          <h2 className="font-pixel text-xl font-bold">Join {ambassador.display_name}'s list</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Get told first about build nights, workshops, and demo days near you. Unsubscribe any time.
          </p>
          {joined ? (
            <p className="mt-4 inline-flex items-center gap-2 font-pixel text-sm text-accent">
              <CheckCircle2 size={16} /> You are on the list
            </p>
          ) : (
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <Input placeholder="Your name" maxLength={100} value={name} onChange={(e) => setName(e.target.value)} />
              <Input placeholder="you@email.com" maxLength={255} value={email} onChange={(e) => setEmail(e.target.value)} />
              <Button
                onClick={join}
                disabled={saving}
                className="rounded-none border-2 border-foreground bg-accent font-pixel text-accent-foreground"
              >
                {saving ? "Joining..." : "Join"}
              </Button>
            </div>
          )}
        </section>

        {past.length > 0 && (
          <section className="mt-10">
            <h2 className="font-pixel text-xl font-bold">Past events</h2>
            <div className="mt-4 grid gap-3">
              {past.map((e) => (
                <Link
                  key={e.id}
                  to={`/e/${e.slug}`}
                  className="border-2 border-dashed border-border p-4 text-sm text-muted-foreground transition-colors hover:border-accent/50"
                >
                  {e.title} · {formatEventDate(e.starts_at, e.timezone)}
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
