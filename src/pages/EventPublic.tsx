import { toEmbedUrl } from "@/lib/videoEmbed";
import { useState } from "react";
import { Link, useParams, useSearchParams } from "@/lib/router-compat";
import PublicNav from "@/components/PublicNav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/lib/supabaseClient";
import { usePublicEvent } from "@/hooks/useAmbassador";
import { formatEventDate, formatEventTimeRange, eventStatusLabel } from "@/lib/ambassadorProgram";
import { CalendarDays, MapPin, Video, CheckCircle2, ExternalLink } from "lucide-react";
import { toast } from "sonner";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function EventPublic() {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const preview = searchParams.get("preview") === "1";
  const { data: event, isLoading } = usePublicEvent(slug, preview);

  const [form, setForm] = useState({ name: "", email: "", note: "" });
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);

  const rsvp = async () => {
    if (form.name.trim().length < 2) {
      toast.error("Enter your name.");
      return;
    }
    if (!EMAIL_RE.test(form.email.trim())) {
      toast.error("Enter a valid email address.");
      return;
    }
    setSaving(true);
    const email = form.email.trim().toLowerCase();
    const { error } = await supabase.from("event_rsvps").insert({
      event_id: event.id,
      name: form.name.trim(),
      email,
      note: form.note.trim() || null,
    });
    if (!error || error.message.includes("duplicate")) {
      await supabase.from("ambassador_members").insert({
        ambassador_id: event.ambassador_id,
        email,
        name: form.name.trim(),
        source: "event",
      });
      setDone(true);
    } else {
      toast.error(error.message);
    }
    setSaving(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <PublicNav />
        <p className="pt-32 text-center font-pixel text-sm text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <PublicNav />
        <div className="mx-auto max-w-xl px-6 pt-32 text-center">
          <h1 className="font-pixel text-2xl font-bold">Event not found</h1>
          <Button asChild variant="outline" className="mt-6 rounded-none border-2 font-pixel">
            <Link to="/ambassadors/wall">See all ambassadors</Link>
          </Button>
        </div>
      </div>
    );
  }

  const host = event.ambassadors;
  const links: Record<string, string> = event.external_links || {};

  return (
    <div className="min-h-screen bg-background text-foreground">
      <PublicNav />
      <div className="mx-auto max-w-3xl px-6 pb-24 pt-28">
        {preview && (
          <div className="mb-6 border-2 border-accent bg-accent/10 p-4">
            <p className="font-pixel text-xs uppercase tracking-[0.16em] text-accent">Preview</p>
            <p className="mt-1 text-sm">
              This is exactly how your page will look once it is approved. Only you and the SUMMON team can
              see it right now, and registration is turned off in preview.
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Status: {eventStatusLabel(event.status)}
            </p>
          </div>
        )}

        {event.cover_url && (
          <img
            src={event.cover_url}
            alt={`Header image for ${event.title}`}
            className="mb-6 h-56 w-full border-2 border-border object-cover md:h-72"
          />
        )}
        <span className="font-pixel text-xs uppercase tracking-[0.18em] text-accent">SUMMON Community Event</span>
        <div className="mt-2 flex items-start gap-4">
          {event.logo_url && (
            <img
              src={event.logo_url}
              alt={`Host logo for ${event.title}`}
              className="h-14 w-14 shrink-0 border-2 border-border bg-card object-contain p-1"
            />
          )}
          <h1 className="font-pixel text-3xl font-bold md:text-5xl">{event.title}</h1>
        </div>


        <div className="mt-5 flex flex-wrap gap-4 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <CalendarDays size={14} /> {formatEventDate(event.starts_at, event.timezone)}
            {event.ends_at
              ? ` to ${formatEventTimeRange(event.ends_at, null, event.timezone)}`
              : ""}

          </span>
          {event.location_type === "online" ? (
            <span className="inline-flex items-center gap-1">
              <Video size={14} /> Online
            </span>
          ) : (
            <span className="inline-flex items-center gap-1">
              <MapPin size={14} /> {event.venue || "Venue shared after RSVP"}
            </span>
          )}
          {host && (
            <Link to={`/a/${host.handle}`} className="text-accent hover:underline">
              Hosted by {host.display_name}
            </Link>
          )}
        </div>

        {event.description && (
          <p className="mt-6 whitespace-pre-line leading-7 text-muted-foreground">{event.description}</p>
        )}

        {(event as any).video_url && (
          <div className="mt-8 border-2 border-border">
            {toEmbedUrl((event as any).video_url) ? (
              <iframe
                src={toEmbedUrl((event as any).video_url) as string}
                title={`Video for ${event.title}`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture"
                allowFullScreen
                className="aspect-video w-full"
              />
            ) : (
              <video src={(event as any).video_url} controls className="aspect-video w-full bg-black" />
            )}
          </div>
        )}

        {(event.gallery_urls || []).length > 0 && (
          <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3">
            {event.gallery_urls.map((g: string) => (
              <img
                key={g}
                src={g}
                alt={`Photo from ${event.title}`}
                loading="lazy"
                className="h-32 w-full border-2 border-border object-cover"
              />
            ))}
          </div>
        )}


        <section className="mt-10 border-2 border-accent/40 bg-accent/10 p-6">
          <h2 className="font-pixel text-xl font-bold">Register</h2>
          {done ? (
            <div className="mt-3">
              <p className="inline-flex items-center gap-2 font-pixel text-sm text-accent">
                <CheckCircle2 size={16} /> You are registered
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Check your inbox for the details. Bring a laptop and the thing you are stuck on.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              <Input
                placeholder="Your name"
                maxLength={100}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <Input
                placeholder="you@email.com"
                maxLength={255}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
              <Textarea
                rows={2}
                maxLength={500}
                placeholder="What are you working on? (optional)"
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
              />
              <Button
                onClick={rsvp}
                disabled={saving || preview}
                className="rounded-none border-2 border-foreground bg-accent font-pixel text-accent-foreground"
              >
                {preview ? "Registration opens once approved" : saving ? "Saving..." : "Save my spot"}
              </Button>

            </div>
          )}
        </section>

        {Object.keys(links).length > 0 && (
          <section className="mt-8">
            <h2 className="font-pixel text-sm uppercase tracking-[0.14em] text-muted-foreground">
              Also listed on
            </h2>
            <div className="mt-3 flex flex-wrap gap-3">
              {Object.entries(links).map(([label, url]) => (
                <a
                  key={label}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 border-2 border-border px-3 py-1 text-xs hover:border-accent/60"
                >
                  {label} <ExternalLink size={12} />
                </a>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
