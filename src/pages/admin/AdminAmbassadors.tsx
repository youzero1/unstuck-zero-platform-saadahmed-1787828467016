import { useState } from "react";
import {
  useAdminEvents,
  useAmbassadorApplications,
  usePendingRecaps,
  useUpdateApplication,
} from "@/hooks/useAmbassador";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  trackLabel,
  slugify,
  POINT_RULES,
  formatEventDate,
  eventStatusLabel,
} from "@/lib/ambassadorProgram";
import EventCreditCodes from "@/components/credits/EventCreditCodes";
import AmbassadorCreditsAdmin from "@/components/credits/AmbassadorCreditsAdmin";

import { toast } from "sonner";


const STATUSES = ["submitted", "reviewing", "interview_invited", "approved", "waitlisted", "rejected"];

export default function AdminAmbassadors() {
  const { data: apps = [], refetch } = useAmbassadorApplications();
  const { data: recaps = [], refetch: refetchRecaps } = usePendingRecaps();
  const { data: events = [], refetch: refetchEvents } = useAdminEvents();
  const update = useUpdateApplication();
  const [handles, setHandles] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});

  const reviewEvent = async (ev: any, status: "published" | "changes_requested") => {
    const { error } = await supabase
      .from("ambassador_events")
      .update({ status, review_note: notes[ev.id]?.trim() || null })
      .eq("id", ev.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(status === "published" ? "Event is live" : "Sent back for changes");
    refetchEvents();
  };


  const setStatus = async (id: string, status: string) => {
    await update.mutateAsync({ id, status });
    toast.success(`Marked ${status.replace("_", " ")}`);
  };

  const approve = async (app: any) => {
    if (!app.user_id) {
      toast.error("This application has no linked account. Ask them to sign in and reapply.");
      return;
    }
    const handle = (handles[app.id] || slugify(app.full_name)).toLowerCase();
    const { error } = await supabase.from("ambassadors").insert({

      user_id: app.user_id,
      application_id: app.id,
      handle,
      display_name: app.full_name,
      city: app.city,
      country: app.country,
      track: app.track,
      status: "active",
    });
    if (error) {
      toast.error(error.message);
      return;
    }
    await update.mutateAsync({ id: app.id, status: "approved" });
    toast.success(`${app.full_name} is now an ambassador`);
    refetch();
  };

  const reviewRecap = async (recap: any, approved: boolean) => {
    const { error } = await supabase
      .from("event_recaps")
      .update({ status: approved ? "approved" : "changes_requested", reviewed_at: new Date().toISOString() })
      .eq("id", recap.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    if (approved) {
      const hosted = POINT_RULES.find((x) => x.action === "event_hosted")?.points ?? 100;
      const perAttendee = POINT_RULES.find((x) => x.action === "attendee")?.points ?? 5;
      await supabase.rpc("award_ambassador_points", {
        _ambassador_id: recap.ambassador_id,
        _action: "event_hosted",
        _points: hosted + perAttendee * (recap.attendance_count || 0),
        _note: recap.ambassador_events?.title || "Event hosted",
        _ref_id: recap.event_id,
      });
      await supabase.from("ambassador_events").update({ status: "completed" }).eq("id", recap.event_id);
    }
    toast.success(approved ? "Recap approved and points awarded" : "Sent back for changes");
    refetchRecaps();
  };

  return (
    <div className="mx-auto max-w-6xl p-6">
      <h1 className="font-pixel text-3xl font-bold">Ambassador Program</h1>
      <Tabs defaultValue="applications" className="mt-6">
        <TabsList>
          <TabsTrigger value="applications">Applications ({apps.length})</TabsTrigger>
          <TabsTrigger value="recaps">Recaps ({recaps.length})</TabsTrigger>
          <TabsTrigger value="events">
            Events ({events.filter((e: any) => e.status === "pending_review").length})
          </TabsTrigger>
          <TabsTrigger value="credits">Credits</TabsTrigger>

        </TabsList>


        <TabsContent value="applications" className="mt-6 space-y-4">
          {apps.map((app: any) => (
            <div key={app.id} className="border-2 border-border bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-pixel text-lg font-bold">{app.full_name}</h2>
                  <p className="text-sm text-muted-foreground">
                    {app.email} · {trackLabel(app.track)} · {app.city || "Remote"}
                  </p>
                </div>
                <span className="border-2 border-accent/40 px-3 py-1 font-pixel text-xs uppercase tracking-[0.14em] text-accent">
                  {String(app.status).replace("_", " ")}
                </span>
              </div>

              <div className="mt-4 grid gap-3 text-sm md:grid-cols-2">
                <Detail label="Community size" value={app.community_size} />
                <Detail label="Availability" value={app.availability} />
                <Detail label="First event idea" value={app.first_event_idea} />
                <Detail label="Why SUMMON" value={app.why_summon} />
              </div>

              {(app.community_links || []).length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {app.community_links.map((l: string) => (
                    <a
                      key={l}
                      href={l}
                      target="_blank"
                      rel="noreferrer"
                      className="border-2 border-border px-2 py-1 text-xs hover:border-accent/60"
                    >
                      {l}
                    </a>
                  ))}
                </div>
              )}

              {app.headshot_url && (
                <img
                  src={app.headshot_url}
                  alt={`${app.full_name} headshot`}
                  className="mt-4 h-28 w-28 border-2 border-border object-cover"
                />
              )}

              {app.video_url && (
                <video src={app.video_url} controls className="mt-4 w-full max-w-md border-2 border-border" />
              )}

              <div className="mt-4 flex flex-wrap items-center gap-2">
                {STATUSES.filter((s) => s !== "approved").map((s) => (
                  <Button
                    key={s}
                    variant="outline"
                    className="rounded-none border-2 font-pixel text-xs"
                    onClick={() => setStatus(app.id, s)}
                  >
                    {s.replace("_", " ")}
                  </Button>
                ))}
              </div>

              {app.status !== "approved" && (
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t-2 border-dashed border-border pt-4">
                  <Input
                    className="max-w-xs"
                    placeholder={slugify(app.full_name)}
                    value={handles[app.id] ?? ""}
                    onChange={(e) => setHandles({ ...handles, [app.id]: e.target.value })}
                  />
                  <Button
                    className="rounded-none border-2 border-foreground bg-accent font-pixel text-accent-foreground"
                    onClick={() => approve(app)}
                  >
                    Approve and create ambassador
                  </Button>
                </div>
              )}
            </div>
          ))}
        </TabsContent>

        <TabsContent value="recaps" className="mt-6 space-y-4">
          {recaps.map((r: any) => (
            <div key={r.id} className="border-2 border-border bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-pixel text-lg font-bold">{r.ambassador_events?.title}</h2>
                  <p className="text-sm text-muted-foreground">
                    {r.ambassadors?.display_name} · {r.attendance_count} attended
                  </p>
                </div>
                <span className="font-pixel text-xs uppercase tracking-[0.14em] text-accent">{r.status}</span>
              </div>
              <p className="mt-3 whitespace-pre-line text-sm text-muted-foreground">{r.highlights}</p>
              <p className="mt-2 text-xs text-muted-foreground">
                {(r.photo_paths || []).length} photos · {(r.social_links || []).length} posts ·{" "}
                {(r.projects_built || []).length} projects
              </p>
              {r.status !== "approved" && (
                <div className="mt-4 flex gap-2">
                  <Button
                    className="rounded-none border-2 border-foreground bg-accent font-pixel text-accent-foreground"
                    onClick={() => reviewRecap(r, true)}
                  >
                    Approve and award points
                  </Button>
                  <Button
                    variant="outline"
                    className="rounded-none border-2 font-pixel"
                    onClick={() => reviewRecap(r, false)}
                  >
                    Request changes
                  </Button>
                </div>
              )}
            </div>
          ))}
        </TabsContent>

        <TabsContent value="events" className="mt-6 space-y-4">
          {events.length === 0 && (
            <p className="text-sm text-muted-foreground">No events submitted yet.</p>
          )}
          {events.map((ev: any) => (
            <div key={ev.id} className="border-2 border-border bg-card p-5">
              {ev.cover_url && (
                <img
                  src={ev.cover_url}
                  alt={`Header image for ${ev.title}`}
                  className="mb-4 h-40 w-full border-2 border-border object-cover"
                />
              )}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-pixel text-lg font-bold">{ev.title}</h2>
                  <p className="text-sm text-muted-foreground">
                    {ev.ambassadors?.display_name} · {formatEventDate(ev.starts_at, ev.timezone)} ·{" "}
                    {ev.venue || ev.online_url || "Location TBC"}
                  </p>
                </div>
                <span className="border-2 border-accent/40 px-3 py-1 font-pixel text-xs uppercase tracking-[0.14em] text-accent">
                  {eventStatusLabel(ev.status)}
                </span>
              </div>
              {ev.description && (
                <p className="mt-3 whitespace-pre-line text-sm text-muted-foreground">{ev.description}</p>
              )}
              {ev.logo_url && (
                <img
                  src={ev.logo_url}
                  alt={`Partner logo for ${ev.title}`}
                  className="mt-3 h-12 w-auto object-contain"
                />
              )}
              {(ev.gallery_urls || []).length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {ev.gallery_urls.map((g: string) => (
                    <img
                      key={g}
                      src={g}
                      alt={`Photo from ${ev.title}`}
                      className="h-16 w-16 border-2 border-border object-cover"
                    />
                  ))}
                </div>
              )}
              {ev.review_note && (
                <p className="mt-3 text-xs text-muted-foreground">Last note: {ev.review_note}</p>
              )}
              {ev.status !== "published" && ev.status !== "completed" && (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Input
                    placeholder="Note for the ambassador (optional)"
                    className="max-w-xs rounded-none border-2"
                    value={notes[ev.id] || ""}
                    onChange={(e) => setNotes({ ...notes, [ev.id]: e.target.value })}
                  />
                  <Button
                    className="rounded-none border-2 border-foreground bg-accent font-pixel text-accent-foreground"
                    onClick={() => reviewEvent(ev, "published")}
                  >
                    Approve and publish
                  </Button>
                  <Button
                    variant="outline"
                    className="rounded-none border-2 font-pixel"
                    onClick={() => reviewEvent(ev, "changes_requested")}
                  >
                    Request changes
                  </Button>
                </div>
              )}

              <EventCreditCodes
                eventId={ev.id}
                ambassadorId={ev.ambassador_id}
                eventTitle={ev.title}
              />
            </div>
          ))}
        </TabsContent>

        <TabsContent value="credits" className="mt-6">
          <AmbassadorCreditsAdmin />
        </TabsContent>

      </Tabs>

    </div>
  );
}

function Detail({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <div>
      <p className="font-pixel text-xs uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
      <p className="mt-1">{value}</p>
    </div>
  );
}
