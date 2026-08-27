import { useEffect, useState } from "react";
import { Link, useParams } from "@/lib/router-compat";
import {
  useEvent,
  useEventRecap,
  useEventRsvps,
  useMyAmbassador,
  useSaveEvent,
  useSubmitRecap,
} from "@/hooks/useAmbassador";
import EventRegistrations from "@/components/ambassador/EventRegistrations";
import { Button } from "@/components/ui/button";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { supabase } from "@/lib/supabaseClient";
import EventMediaFields, { type EventMedia } from "@/components/ambassador/EventMediaFields";
import PixelDateTimeRange from "@/components/ambassador/PixelDateTimeRange";

import { formatEventDate, eventStatusLabel } from "@/lib/ambassadorProgram";
import { ArrowLeft, Copy, Download, Eye, Upload } from "lucide-react";
import { toast } from "sonner";

/** ISO timestamp to the local "YYYY-MM-DDTHH:mm" the picker uses. */
function toLocalInput(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}


export default function AmbassadorEventManage() {
  const { eventId } = useParams<{ eventId: string }>();
  const { data: ambassador } = useMyAmbassador();
  const { data: event, isLoading } = useEvent(eventId);
  const { data: rsvps = [] } = useEventRsvps(eventId);
  const { data: recap } = useEventRecap(eventId);
  const saveEvent = useSaveEvent();
  const submitRecap = useSubmitRecap();

  const [edit, setEdit] = useState({
    title: "",
    description: "",
    venue: "",
    starts_at: "",
    ends_at: "",
  });

  const [form, setForm] = useState({
    highlights: "",
    social_links: "",
    projects_built: "",
  });
  const [photos, setPhotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [media, setMedia] = useState<EventMedia>({
    cover_url: "",
    logo_url: "",
    gallery_urls: [],
    video_url: "",
  });

  useEffect(() => {
    if (event) {
      setEdit({
        title: event.title,
        description: event.description || "",
        venue: event.venue || "",
        starts_at: toLocalInput(event.starts_at),
        ends_at: toLocalInput(event.ends_at),
      });

      setMedia({
        cover_url: event.cover_url || "",
        logo_url: (event as any).logo_url || "",
        gallery_urls: (event as any).gallery_urls || [],
        video_url: (event as any).video_url || "",
      });
    }
  }, [event]);


  useEffect(() => {
    if (recap) {
      setForm({
        highlights: recap.highlights || "",
        social_links: (recap.social_links || []).join("\n"),
        projects_built: (recap.projects_built || []).join("\n"),
      });
      setPhotos(recap.photo_paths || []);
    }
  }, [recap]);

  if (isLoading) return <p className="p-8 font-pixel text-sm text-muted-foreground">Loading...</p>;
  if (!event) return <p className="p-8 font-pixel text-sm">Event not found.</p>;

  const publicUrl =
    typeof window !== "undefined" ? `${window.location.origin}/e/${event.slug}` : `/e/${event.slug}`;
  const past = new Date(event.starts_at) < new Date();
  const locked = recap?.status === "approved";

  const uploadPhotos = async (files: FileList | null) => {
    if (!files || !ambassador) return;
    setUploading(true);
    const paths: string[] = [];
    for (const file of Array.from(files).slice(0, 10)) {
      if (file.size > 15 * 1024 * 1024) {
        toast.error(`${file.name} is over 15MB`);
        continue;
      }
      const path = `recaps/${ambassador.id}/${event.id}/${Date.now()}-${file.name}`;
      const { error } = await supabase.storage.from("ambassador-uploads").upload(path, file);
      if (error) toast.error(error.message);
      else paths.push(path);
    }
    setPhotos((p) => [...p, ...paths]);
    setUploading(false);
  };

  const saveDetails = async () => {
    await saveEvent.mutateAsync({
      id: event.id,
      title: edit.title,
      description: edit.description || null,
      venue: edit.venue || null,
      ...(edit.starts_at ? { starts_at: new Date(edit.starts_at).toISOString() } : {}),
      ends_at: edit.ends_at ? new Date(edit.ends_at).toISOString() : null,

      cover_url: media.cover_url || null,
      logo_url: media.logo_url || null,
      gallery_urls: media.gallery_urls,
      video_url: media.video_url || null,
      ...(event.status === "changes_requested" ? { status: "pending_review" } : {}),
    } as any);
    toast.success(
      event.status === "published" || event.status === "completed"
        ? "Event updated"
        : "Changes saved and sent for approval",
    );
  };


  const sendRecap = async () => {
    if (form.highlights.trim().length < 20) {
      toast.error("Tell us what happened, a couple of sentences is enough.");
      return;
    }
    try {
      await submitRecap.mutateAsync({
        id: recap?.id,
        event_id: event.id,
        ambassador_id: ambassador!.id,
        attendance_count: rsvps.length,
        highlights: form.highlights.trim(),
        social_links: form.social_links.split("\n").map((s) => s.trim()).filter(Boolean),
        projects_built: form.projects_built.split("\n").map((s) => s.trim()).filter(Boolean),
        photo_paths: photos,
        status: "submitted",
      });
      toast.success("Recap sent for review. Points post once it is approved.");
    } catch (e: any) {
      toast.error(e?.message || "Could not submit the recap");
    }
  };

  const exportRsvps = () => {
    const rows = [
      ["name", "email", "note", "registered"],
      ...rsvps.map((r: any) => [r.name, r.email, r.note || "", r.created_at]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${event.slug}-rsvps.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-4xl p-6">
      <Link
        to="/ambassador"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft size={16} /> Back to the center
      </Link>

      <h1 className="mt-6 font-pixel text-3xl font-bold">{event.title}</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {formatEventDate(event.starts_at, event.timezone)} · {eventStatusLabel(event.status)}
      </p>

      <div className="mt-4">
        <Button asChild variant="outline" className="rounded-none border-2 font-pixel">
          <a href={`/e/${event.slug}?preview=1`} target="_blank" rel="noreferrer">
            <Eye className="mr-2 h-4 w-4" /> Preview public page
          </a>
        </Button>
        <p className="mt-2 text-xs text-muted-foreground">
          Save your changes first, then preview. Only you and the SUMMON team can see the preview.
        </p>
      </div>



      {event.status === "pending_review" && (
        <p className="mt-4 border-2 border-accent/40 bg-accent/10 p-4 text-sm">
          The SUMMON team is reviewing this event. Your RSVP link goes live once it is approved.
        </p>
      )}
      {event.status === "changes_requested" && (
        <div className="mt-4 border-2 border-destructive/40 bg-destructive/10 p-4 text-sm">
          <p className="font-pixel text-xs uppercase tracking-[0.14em]">Changes requested</p>
          <p className="mt-1">{(event as any).review_note || "Update the details and send it back."}</p>
        </div>
      )}

      {(event.status === "published" || event.status === "completed") && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <code className="border-2 border-border px-3 py-2 text-xs">{publicUrl}</code>
          <Button
            variant="outline"
            className="rounded-none border-2 font-pixel"
            onClick={() => {
              navigator.clipboard.writeText(publicUrl);
              toast.success("RSVP link copied");
            }}
          >
            <Copy className="mr-2 h-4 w-4" /> Copy RSVP link
          </Button>
        </div>
      )}


      <section className="mt-8 border-2 border-border bg-card p-6">
        <h2 className="font-pixel text-lg font-bold">Event details</h2>
        <div className="mt-4 space-y-4">
          <PixelDateTimeRange
            value={{ starts_at: edit.starts_at, ends_at: edit.ends_at }}
            onChange={(v) => setEdit({ ...edit, starts_at: v.starts_at, ends_at: v.ends_at })}
          />

          <div>
            <Label className="font-pixel text-xs uppercase tracking-[0.14em]">Title</Label>
            <Input
              className="mt-2"
              value={edit.title}
              maxLength={120}
              onChange={(e) => setEdit({ ...edit, title: e.target.value })}
            />
          </div>
          <div>
            <Label className="font-pixel text-xs uppercase tracking-[0.14em]">Venue</Label>
            <Input
              className="mt-2"
              value={edit.venue}
              maxLength={200}
              onChange={(e) => setEdit({ ...edit, venue: e.target.value })}
            />
          </div>
          <div>
            <Label className="font-pixel text-xs uppercase tracking-[0.14em]">Description</Label>
            <Textarea
              className="mt-2"
              rows={4}
              maxLength={2000}
              value={edit.description}
              onChange={(e) => setEdit({ ...edit, description: e.target.value })}
            />
          </div>
          <div className="border-t-2 border-dashed border-border pt-4">
            <EventMediaFields value={media} onChange={setMedia} />
          </div>
        </div>

        <Button
          onClick={saveDetails}
          disabled={saveEvent.isPending}
          className="mt-4 rounded-none border-2 border-foreground bg-accent font-pixel text-accent-foreground"
        >
          Save changes
        </Button>
      </section>

      <EventRegistrations eventId={eventId} eventSlug={event.slug} />


      <section className="mt-6 border-2 border-accent/40 bg-accent/10 p-6">
        <h2 className="font-pixel text-lg font-bold">Event recap</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {locked
            ? "This recap is approved. Your points are in the ledger."
            : past
              ? "Send the recap within a week of the event to earn your points."
              : "You can fill this in once the event has happened."}
        </p>
        <div className="mt-4 space-y-4">
          <div className="border-2 border-border bg-background p-3">
            <p className="font-pixel text-xs uppercase tracking-[0.14em]">Headcount</p>
            <p className="mt-1 text-sm text-muted-foreground">
              We use your registration list, so you do not need to enter it. Right now that is{" "}
              <span className="font-pixel text-foreground">{rsvps.length}</span> registered.
            </p>
          </div>
          <div>
            <Label className="font-pixel text-xs uppercase tracking-[0.14em]">What happened</Label>
            <Textarea
              className="mt-2"
              rows={4}
              maxLength={2000}
              disabled={locked}
              value={form.highlights}
              onChange={(e) => setForm({ ...form, highlights: e.target.value })}
            />
          </div>
          <div>
            <Label className="font-pixel text-xs uppercase tracking-[0.14em]">
              Social posts, one link per line
            </Label>
            <Textarea
              className="mt-2"
              rows={3}
              disabled={locked}
              value={form.social_links}
              onChange={(e) => setForm({ ...form, social_links: e.target.value })}
            />
          </div>
          <div>
            <Label className="font-pixel text-xs uppercase tracking-[0.14em]">
              Projects or sites built, one per line
            </Label>
            <Textarea
              className="mt-2"
              rows={3}
              disabled={locked}
              value={form.projects_built}
              onChange={(e) => setForm({ ...form, projects_built: e.target.value })}
            />
          </div>
          <div>
            <Label className="font-pixel text-xs uppercase tracking-[0.14em]">Photos</Label>
            <div className="mt-2 flex items-center gap-3">
              <input
                id="recap-photos"
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                disabled={locked}
                onChange={(e) => uploadPhotos(e.target.files)}
              />
              <Button
                asChild
                variant="outline"
                className="rounded-none border-2 font-pixel"
                disabled={locked || uploading}
              >
                <label htmlFor="recap-photos" className="cursor-pointer">
                  <Upload className="mr-2 h-4 w-4" />
                  {uploading ? "Uploading..." : "Upload photos"}
                </label>
              </Button>
              <span className="text-xs text-muted-foreground">{photos.length} uploaded</span>
            </div>
          </div>
        </div>
        {!locked && (
          <Button
            onClick={sendRecap}
            disabled={!past || submitRecap.isPending}
            className="mt-5 rounded-none border-2 border-foreground bg-accent font-pixel text-accent-foreground"
          >
            {submitRecap.isPending ? "Sending..." : recap ? "Update recap" : "Submit recap"}
          </Button>
        )}
        {recap?.status === "submitted" && (
          <p className="mt-3 font-pixel text-xs uppercase tracking-[0.14em] text-accent">
            In review
          </p>
        )}
      </section>
    </div>
  );
}
