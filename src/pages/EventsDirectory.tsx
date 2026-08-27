import { useMemo, useState } from "react";
import { Link } from "@/lib/router-compat";
import PublicNav from "@/components/PublicNav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAllPublicEvents } from "@/hooks/useAmbassador";
import { formatEventDate, formatEventTimeRange } from "@/lib/ambassadorProgram";
import { CalendarDays, MapPin, Video, Search, Users, ArrowRight } from "lucide-react";

type Filter = "upcoming" | "online" | "past";

function eventCity(ev: any): string {
  return (ev.ambassadors?.city || "").trim();
}

function eventPlace(ev: any): string {
  if (ev.location_type === "online") return "Online";
  const city = eventCity(ev);
  const country = (ev.ambassadors?.country || "").trim();
  return [ev.venue, city, country].filter(Boolean).join(", ") || "Location shared after you register";
}

/** Best guess at the visitor's city from their browser time zone, e.g. America/New_York. */
function guessCity(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const part = tz.split("/").pop() || "";
    return part.replace(/_/g, " ");
  } catch {
    return "";
  }
}

export default function EventsDirectory() {
  const { data: events, isLoading } = useAllPublicEvents();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("upcoming");

  const nearbyCity = useMemo(guessCity, []);
  const all = events || [];
  const now = Date.now();

  const cities = useMemo(() => {
    const set = new Set<string>();
    all.forEach((ev) => {
      const c = eventCity(ev);
      if (c) set.add(c);
    });
    return Array.from(set).sort().slice(0, 10);
  }, [all]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all
      .filter((ev) => {
        const upcoming = new Date(ev.starts_at).getTime() >= now;
        if (filter === "upcoming") return upcoming;
        if (filter === "past") return !upcoming;
        return upcoming && ev.location_type === "online";
      })
      .filter((ev) => {
        if (!q) return true;
        const hay = [
          ev.title,
          ev.description,
          ev.venue,
          eventCity(ev),
          ev.ambassadors?.country,
          ev.ambassadors?.display_name,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return hay.includes(q);
      })
      .sort((a, b) =>
        filter === "past"
          ? new Date(b.starts_at).getTime() - new Date(a.starts_at).getTime()
          : new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime(),
      );
  }, [all, query, filter, now]);

  const nearbyCount = useMemo(() => {
    if (!nearbyCity) return 0;
    return all.filter(
      (ev) =>
        new Date(ev.starts_at).getTime() >= now &&
        eventCity(ev).toLowerCase() === nearbyCity.toLowerCase(),
    ).length;
  }, [all, nearbyCity, now]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <PublicNav />

      <section className="mx-auto max-w-5xl px-6 pb-10 pt-28">
        <span className="font-pixel text-xs uppercase tracking-[0.18em] text-accent">SUMMON Events</span>
        <h1 className="mt-2 font-pixel text-3xl font-bold md:text-5xl">Build nights near you</h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          Free community events hosted by SUMMON ambassadors. Come build something real, get unstuck with a
          human, and meet other builders in your city or school.
        </p>

        {nearbyCity && (
          <p className="mt-3 text-sm text-muted-foreground">
            {nearbyCount > 0 ? (
              <>
                {nearbyCount} upcoming near {nearbyCity}.{" "}
                <button
                  type="button"
                  className="text-accent underline"
                  onClick={() => {
                    setFilter("upcoming");
                    setQuery(nearbyCity);
                  }}
                >
                  Show them
                </button>
              </>
            ) : (
              <>Nothing scheduled near {nearbyCity} yet. You could be the first host.</>
            )}
          </p>
        )}

        <div className="mt-8 flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by city, school, or topic"
              className="rounded-none border-2 pl-9"
              aria-label="Search events"
            />
          </div>
          <div className="flex gap-2">
            {(["upcoming", "online", "past"] as Filter[]).map((f) => (
              <Button
                key={f}
                type="button"
                variant={filter === f ? "default" : "outline"}
                onClick={() => setFilter(f)}
                className="rounded-none border-2 font-pixel text-xs uppercase"
              >
                {f}
              </Button>
            ))}
          </div>
        </div>

        {cities.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {cities.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setQuery(query === c ? "" : c)}
                className={`border-2 px-3 py-1 font-pixel text-xs uppercase tracking-wide ${
                  query === c ? "border-accent text-accent" : "border-border text-muted-foreground"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="mx-auto max-w-5xl px-6 pb-16">
        {isLoading ? (
          <p className="font-pixel text-sm text-muted-foreground">Loading events...</p>
        ) : filtered.length === 0 ? (
          <div className="border-2 border-border bg-card p-8 text-center">
            <h2 className="font-pixel text-xl font-bold">
              {query ? `No events matching "${query}" yet` : "No events on the calendar yet"}
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm text-muted-foreground">
              Every SUMMON event starts with one person deciding to host it. We give you the run of show, the
              slides, free build credits for your guests, and a page like this to collect sign ups.
            </p>
            <Button asChild className="mt-6 rounded-none border-2 font-pixel">
              <Link to="/ambassadors/apply">Host one in your city</Link>
            </Button>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {filtered.map((ev) => (
              <Link
                key={ev.id}
                to={`/e/${ev.slug}`}
                className="group flex flex-col border-2 border-border bg-card transition-colors hover:border-accent"
              >
                {ev.cover_url ? (
                  <img
                    src={ev.cover_url}
                    alt={`Header image for ${ev.title}`}
                    loading="lazy"
                    className="h-40 w-full border-b-2 border-border object-cover"
                  />
                ) : (
                  <div className="flex h-40 items-center justify-center border-b-2 border-border bg-muted/30">
                    <span className="font-pixel text-2xl text-muted-foreground">SUMMON</span>
                  </div>
                )}
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="font-pixel text-lg font-bold group-hover:text-accent">{ev.title}</h2>
                  <div className="mt-3 space-y-1 text-sm text-muted-foreground">
                    <span className="flex items-center gap-2">
                      <CalendarDays size={14} /> {formatEventDate(ev.starts_at, ev.timezone)}
                      {ev.ends_at ? ` to ${formatEventTimeRange(ev.ends_at, null, ev.timezone)}` : ""}
                    </span>
                    <span className="flex items-center gap-2">
                      {ev.location_type === "online" ? <Video size={14} /> : <MapPin size={14} />}
                      {eventPlace(ev)}
                    </span>
                    {ev.ambassadors?.display_name && (
                      <span className="flex items-center gap-2">
                        <Users size={14} /> Hosted by {ev.ambassadors.display_name}
                      </span>
                    )}
                  </div>
                  {ev.description && (
                    <p className="mt-3 line-clamp-3 text-sm text-muted-foreground">{ev.description}</p>
                  )}
                  <span className="mt-4 inline-flex items-center gap-2 font-pixel text-xs uppercase tracking-[0.14em] text-accent">
                    View and register <ArrowRight size={14} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="border-t-2 border-border bg-card">
        <div className="mx-auto max-w-4xl px-6 py-16 text-center">
          <span className="font-pixel text-xs uppercase tracking-[0.18em] text-accent">Bring SUMMON to you</span>
          <h2 className="mt-3 font-pixel text-2xl font-bold md:text-4xl">
            Nothing near you? Host it yourself.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            Students, founders, and community leads run SUMMON build nights at their school, coworking space,
            or office. We hand you the playbook, the slides, and free build credits to give away. You bring
            the room and the people.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild className="rounded-none border-2 font-pixel">
              <Link to="/ambassadors/apply">Host in my city or school</Link>
            </Button>
            <Button asChild variant="outline" className="rounded-none border-2 font-pixel">
              <Link to="/ambassadors">How the ambassador program works</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
