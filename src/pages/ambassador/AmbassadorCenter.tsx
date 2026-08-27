import { useEffect, useMemo, useState } from "react";
import { Link } from "@/lib/router-compat";
import {
  useMyAmbassador,
  useMyAmbassadorApplication,
  useMyEvents,
  useMyMembers,
  usePlaybooks,
  usePointsLedger,
  useAmbassadorResources,
  useSaveEvent,
} from "@/hooks/useAmbassador";
import AmbassadorApplyCta from "@/components/ambassador/AmbassadorApplyCta";
import EventMediaFields, {
  PRESET_COVERS,
  type EventMedia,
} from "@/components/ambassador/EventMediaFields";
import PixelDateTimeRange from "@/components/ambassador/PixelDateTimeRange";
import { ResourceDialog } from "@/components/ambassador/KitDialogs";
import { RESOURCE_DOCS, resourceSlug, type ResourceDoc } from "@/lib/ambassador/kit";
import { DECKS } from "@/lib/ambassador/decks";
import { CodeRow } from "@/components/credits/EventCreditCodes";
import { useAmbassadorCreditBalances, useCreditCodes } from "@/hooks/useCreditCodes";




import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  POINT_RULES,
  TIERS,
  formatEventDate,
  eventStatusLabel,

  nextTier,
  slugify,
  tierLabel,
} from "@/lib/ambassadorProgram";
import {
  CalendarDays,
  Copy,
  Download,
  Eye,
  ExternalLink,
  FileText,
  Trophy,
  Users,
  Plus,
  Pencil,
} from "lucide-react";
import { toast } from "sonner";
import AmbassadorProfileSetup from "@/pages/ambassador/AmbassadorProfileSetup";


export default function AmbassadorCenter() {
  const { data: ambassador, isLoading, refetch } = useMyAmbassador();
  const { data: application } = useMyAmbassadorApplication();
  const [editingProfile, setEditingProfile] = useState(false);

  if (isLoading) {
    return <p className="p-8 font-pixel text-sm text-muted-foreground">Loading your center...</p>;
  }

  if (!ambassador) return <NotAnAmbassadorYet application={application} />;

  const needsSetup = !ambassador.avatar_url || !ambassador.bio;

  if (needsSetup || editingProfile) {
    return (
      <AmbassadorProfileSetup
        ambassador={ambassador}
        mode={needsSetup ? "setup" : "edit"}
        onCancel={needsSetup ? undefined : () => setEditingProfile(false)}
        onDone={() => {
          setEditingProfile(false);
          refetch();
        }}
      />
    );
  }

  return (
    <Center
      ambassadorId={ambassador.id}
      ambassador={ambassador}
      onEditProfile={() => setEditingProfile(true)}
    />
  );
}


function NotAnAmbassadorYet({ application }: { application: any }) {
  const status = application?.status;
  const copy: Record<string, string> = {
    submitted: "Your application is in the queue. We review on a rolling basis.",
    reviewing: "We are reviewing your application right now.",
    interview_invited: "You are invited to an interview. Check your email for the details.",
    waitlisted: "You are on the waitlist for the next class of ambassadors.",
    rejected: "We could not take you this round. You are welcome to apply again next cycle.",
  };

  return (
    <div className="mx-auto max-w-2xl p-8">
      <h1 className="font-pixel text-2xl font-bold">Ambassador Center</h1>
      {application ? (
        <>
          <p className="mt-4 text-muted-foreground">{copy[status] ?? "Your application is in review."}</p>
          <p className="mt-2 font-pixel text-xs uppercase tracking-[0.14em] text-accent">
            Status: {String(status).replace("_", " ")}
          </p>
        </>
      ) : (
        <>
          <p className="mt-4 text-muted-foreground">
            The center unlocks once you are approved as an ambassador. It holds your kit, event
            playbooks, RSVP tools, member list, and rewards.
          </p>
          <AmbassadorApplyCta className="mt-6" />
        </>
      )}
    </div>
  );
}

function Center({
  ambassadorId,
  ambassador,
  onEditProfile,
}: {
  ambassadorId: string;
  ambassador: any;
  onEditProfile: () => void;
}) {
  const { data: events = [] } = useMyEvents(ambassadorId);
  const { data: members = [] } = useMyMembers(ambassadorId);
  const { data: playbooks = [] } = usePlaybooks();
  const { data: resources = [] } = useAmbassadorResources();
  const { data: ledger = [] } = usePointsLedger(ambassadorId);
  const { data: balances = [] } = useAmbassadorCreditBalances();
  const { data: allCodes = [] } = useCreditCodes();
  const creditBalance = balances.find((b) => b.ambassador_id === ambassadorId);
  const myCodes = allCodes.filter((c) => c.ambassador_id === ambassadorId);
  const saveEvent = useSaveEvent();


  const [draft, setDraft] = useState({
    title: "",
    description: "",
    starts_at: "",
    ends_at: "",
    location_type: "in_person",
    venue: "",
    online_url: "",
    capacity: "",
    playbook_key: "",
    luma: "",
    meetup: "",
  });
  const [media, setMedia] = useState<EventMedia>({
    cover_url: PRESET_COVERS[0]?.url ?? "",
    logo_url: "",
    gallery_urls: [],
    video_url: "",
  });
  const [openResource, setOpenResource] = useState<ResourceDoc | null>(null);
  const [tab, setTab] = useState("home");




  const signupLink = useMemo(
    () =>
      typeof window !== "undefined"
        ? `${window.location.origin}/a/${ambassador.handle}`
        : `/a/${ambassador.handle}`,
    [ambassador.handle],
  );

  const next = nextTier(ambassador.points);
  const upcoming = events.filter((e) => new Date(e.starts_at) >= new Date());
  const needsRecap = events.filter(
    (e) => new Date(e.starts_at) < new Date() && e.status !== "completed",
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const key = new URLSearchParams(window.location.search).get("playbook");
    if (!key) return;
    const pb = playbooks.find((p: any) => p.key === key);
    if (!pb) return;
    setDraft((d) => ({ ...d, playbook_key: key, title: d.title || pb.title }));
    setTab("events");
    window.history.replaceState({}, "", window.location.pathname);
    toast.success(`${pb.title} loaded into the event form`);
  }, [playbooks]);

  const usePlaybook = (key: string, title: string) => {
    setDraft((d) => ({ ...d, playbook_key: key, title: d.title || title }));
    setTab("events");
    toast.success(`${title} loaded into the event form`);
  };

  const createEvent = async (mode: "submit" | "preview" = "submit") => {
    if (draft.title.trim().length < 4) {
      toast.error("Give your event a title.");
      return;
    }
    if (!draft.starts_at) {
      toast.error("Pick a date and time.");
      return;
    }
    const external: Record<string, string> = {};
    if (draft.luma) external["Luma"] = draft.luma;
    if (draft.meetup) external["Meetup"] = draft.meetup;
    const slug = `${slugify(draft.title)}-${Math.random().toString(36).slice(2, 6)}`;
    try {
      await saveEvent.mutateAsync({
        ambassador_id: ambassadorId,
        title: draft.title.trim(),
        slug,
        description: draft.description.trim() || null,
        starts_at: new Date(draft.starts_at).toISOString(),
        ends_at: draft.ends_at ? new Date(draft.ends_at).toISOString() : null,

        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
        location_type: draft.location_type,
        venue: draft.venue.trim() || null,
        online_url: draft.online_url.trim() || null,
        capacity: draft.capacity ? Number(draft.capacity) : null,
        playbook_key: draft.playbook_key || null,
        external_links: external,
        cover_url: media.cover_url || null,
        logo_url: media.logo_url || null,
        gallery_urls: media.gallery_urls,
        video_url: media.video_url || null,
        status: mode === "preview" ? "draft" : "pending_review",
      } as any);

      if (mode === "preview") {
        toast.success("Saved as a draft. Opening your preview.");
        if (typeof window !== "undefined") window.open(`/e/${slug}?preview=1`, "_blank");
        return;
      }

      toast.success("Event sent to the SUMMON team for approval");
      setDraft({
        title: "",
        description: "",
        starts_at: "",
        ends_at: "",

        location_type: "in_person",
        venue: "",
        online_url: "",
        capacity: "",
        playbook_key: "",
        luma: "",
        meetup: "",
      });
      setMedia({
        cover_url: PRESET_COVERS[0]?.url ?? "",
        logo_url: "",
        gallery_urls: [],
        video_url: "",
      });

    } catch (e: any) {
      toast.error(e?.message || "Could not create the event");
    }
  };


  const exportMembers = () => {
    const rows = [
      ["email", "name", "source", "joined"],
      ...members.map((m: any) => [m.email, m.name || "", m.source, m.created_at]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "summon-members.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-6xl p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          {ambassador.avatar_url && (
            <img
              src={ambassador.avatar_url}
              alt={`${ambassador.display_name}, SUMMON ambassador`}
              className="h-20 w-20 border-2 border-border object-cover"
            />
          )}
          <div>
            <span className="font-pixel text-xs uppercase tracking-[0.18em] text-accent">
              {tierLabel(ambassador.tier)} Ambassador
            </span>
            <h1 className="mt-1 font-pixel text-3xl font-bold">{ambassador.display_name}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {ambassador.city || "Remote"} · {ambassador.points} points
              {next ? ` · ${next.min - ambassador.points} to ${next.label}` : " · top tier"}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            className="rounded-none border-2 font-pixel"
            onClick={onEditProfile}
          >
            <Pencil className="mr-2 h-4 w-4" /> Edit profile
          </Button>
          <Button asChild variant="outline" className="rounded-none border-2 font-pixel">
            <Link to={`/a/${ambassador.handle}`}>
              View public page <ExternalLink className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>


      <div className="mt-6 grid gap-4 sm:grid-cols-4">
        <Stat label="Events" value={events.length} icon={CalendarDays} />
        <Stat label="Members" value={members.length} icon={Users} />
        <Stat label="Points" value={ambassador.points} icon={Trophy} />
        <Stat label="Needs recap" value={needsRecap.length} icon={FileText} />
      </div>

      <Tabs value={tab} onValueChange={setTab} className="mt-8">
        <TabsList className="flex flex-wrap">
          <TabsTrigger value="home">Home</TabsTrigger>
          <TabsTrigger value="events">Events</TabsTrigger>
          <TabsTrigger value="playbooks">Event ideas</TabsTrigger>
          <TabsTrigger value="resources">Resources</TabsTrigger>
          <TabsTrigger value="members">Members</TabsTrigger>
          <TabsTrigger value="credits">Credits</TabsTrigger>
          <TabsTrigger value="rewards">Rewards</TabsTrigger>

        </TabsList>

        <TabsContent value="home" className="mt-6 space-y-6">
          <Panel title="Next up">
            {upcoming.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No events on the calendar. Pick a playbook and put one up, it takes two minutes.
              </p>
            ) : (
              upcoming.map((e) => (
                <Link
                  key={e.id}
                  to={`/ambassador/event/${e.id}`}
                  className="flex items-center justify-between border-2 border-border p-4 hover:border-accent/60"
                >
                  <span className="font-pixel text-sm">{e.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {formatEventDate(e.starts_at, e.timezone)}
                  </span>
                </Link>
              ))
            )}
          </Panel>
          {needsRecap.length > 0 && (
            <Panel title="Recaps waiting on you">
              <p className="text-sm text-muted-foreground">
                Points post once a recap is approved. Upload photos, headcount, and what got built.
              </p>
              {needsRecap.map((e) => (
                <Link
                  key={e.id}
                  to={`/ambassador/event/${e.id}`}
                  className="mt-3 flex items-center justify-between border-2 border-accent/40 bg-accent/10 p-4"
                >
                  <span className="font-pixel text-sm">{e.title}</span>
                  <span className="font-pixel text-xs uppercase tracking-[0.14em] text-accent">
                    Upload recap
                  </span>
                </Link>
              ))}
            </Panel>
          )}
          <Panel title="Your signup link">
            <div className="flex flex-wrap items-center gap-3">
              <code className="border-2 border-border px-3 py-2 text-xs">{signupLink}</code>
              <Button
                variant="outline"
                className="rounded-none border-2 font-pixel"
                onClick={() => {
                  navigator.clipboard.writeText(signupLink);
                  toast.success("Link copied");
                }}
              >
                <Copy className="mr-2 h-4 w-4" /> Copy
              </Button>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              Put this anywhere you post. Everyone who signs up or RSVPs lands on your member list.
            </p>
          </Panel>
        </TabsContent>

        <TabsContent value="events" className="mt-6 space-y-6">
          <Panel title="Create an event">
            <div className="mb-4">
              <PixelDateTimeRange
                value={{ starts_at: draft.starts_at, ends_at: draft.ends_at }}
                onChange={(v) => setDraft({ ...draft, starts_at: v.starts_at, ends_at: v.ends_at })}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Title">
                <Input value={draft.title} maxLength={120} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
              </Field>

              <Field label="Format">
                <select
                  className="h-10 w-full border-2 border-border bg-background px-3 text-sm"
                  value={draft.location_type}
                  onChange={(e) => setDraft({ ...draft, location_type: e.target.value })}
                >
                  <option value="in_person">In person</option>
                  <option value="online">Online</option>
                </select>
              </Field>
              <Field label={draft.location_type === "online" ? "Video link" : "Venue"}>
                <Input
                  maxLength={200}
                  value={draft.location_type === "online" ? draft.online_url : draft.venue}
                  onChange={(e) =>
                    setDraft(
                      draft.location_type === "online"
                        ? { ...draft, online_url: e.target.value }
                        : { ...draft, venue: e.target.value },
                    )
                  }
                />
              </Field>
              <Field label="Capacity (optional)">
                <Input
                  type="number"
                  value={draft.capacity}
                  onChange={(e) => setDraft({ ...draft, capacity: e.target.value })}
                />
              </Field>
              <Field label="Luma or Meetup mirror (optional)">
                <Input
                  placeholder="https://lu.ma/..."
                  value={draft.luma}
                  onChange={(e) => setDraft({ ...draft, luma: e.target.value })}
                />
              </Field>
            </div>
            <div className="mt-4">
              <Field label="Description">
                <Textarea
                  rows={4}
                  maxLength={2000}
                  value={draft.description}
                  onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                />
              </Field>
            </div>
            <div className="mt-6 border-t-2 border-dashed border-border pt-6">
              <EventMediaFields value={media} onChange={setMedia} />
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              Registration always happens on your SUMMON RSVP page. Mirror the event on Luma, Meetup, or
              WhatsApp if you like, just point those posts back at your page so attendance is tracked.
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              New events go to the SUMMON team for a quick review. Once it is approved your RSVP page goes
              live and you can start sharing the link. Want to see it first? Save it as a draft and preview
              the page, then send it for approval when you are happy with it.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Button
                onClick={() => createEvent("submit")}
                disabled={saveEvent.isPending}
                className="rounded-none border-2 border-foreground bg-accent font-pixel text-accent-foreground"
              >
                <Plus className="mr-2 h-4 w-4" />
                {saveEvent.isPending ? "Sending..." : "Send for approval"}
              </Button>
              <Button
                variant="outline"
                onClick={() => createEvent("preview")}
                disabled={saveEvent.isPending}
                className="rounded-none border-2 font-pixel"
              >
                <Eye className="mr-2 h-4 w-4" /> Save draft and preview
              </Button>
            </div>

          </Panel>

          <Panel title="Your events">
            {events.length === 0 && <p className="text-sm text-muted-foreground">No events yet.</p>}
            <div className="grid gap-3">
              {events.map((e) => (
                <Link
                  key={e.id}
                  to={`/ambassador/event/${e.id}`}
                  className="flex items-center justify-between border-2 border-border p-4 hover:border-accent/60"
                >
                  <div>
                    <p className="font-pixel text-sm">{e.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatEventDate(e.starts_at, e.timezone)} · {eventStatusLabel(e.status)}
                    </p>
                  </div>

                  <span className="font-pixel text-xs uppercase tracking-[0.14em] text-accent">Manage</span>
                </Link>
              ))}
            </div>
          </Panel>
        </TabsContent>

        <TabsContent value="playbooks" className="mt-6">
          <p className="mb-4 text-sm text-muted-foreground">
            Each one is a full guide: run of show, checklist, and copy you can post. Open it, read it, then load it into the event form.
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            {playbooks.map((p: any) => (
              <div key={p.id} className="flex flex-col border-2 border-border bg-card p-5">
                <h3 className="font-pixel text-lg font-bold">{p.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{p.summary}</p>
                <p className="mt-3 text-xs uppercase tracking-[0.12em] text-accent">
                  {p.format} · {Math.round(p.duration_minutes / 60)}h · {p.difficulty}
                </p>
                <ul className="mt-3 space-y-1 text-xs text-muted-foreground">
                  {(p.run_of_show || []).map((s: any, i: number) => (
                    <li key={i}>
                      <span className="font-mono">{s.t}</span> {s.what}
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    asChild
                    className="rounded-none border-2 border-accent bg-accent font-pixel text-accent-foreground"
                  >
                    <Link to={`/ambassador/playbook/${p.key}`}>
                      Open full guide
                    </Link>
                  </Button>
                  <Button
                    variant="outline"
                    className="rounded-none border-2 font-pixel"
                    onClick={() => usePlaybook(p.key, p.title)}
                  >
                    Use this playbook
                  </Button>
                </div>
              </div>
            ))}
          </div>

        </TabsContent>

        <TabsContent value="resources" className="mt-6">
          <p className="mb-4 text-sm text-muted-foreground">
            Everything here opens right in the app. Copy the parts you need or download them.
          </p>

          <h3 className="mb-3 font-pixel text-sm uppercase tracking-[0.14em]">Pitch decks</h3>
          <div className="mb-8 grid gap-3 md:grid-cols-2">
            {Object.values(DECKS).map((d) => (
              <Link
                key={d.key}
                to={`/ambassador/deck/${d.key}`}
                className="border-2 border-border bg-card p-5 transition-colors hover:border-accent/60"
              >
                <span className="font-pixel text-xs uppercase tracking-[0.14em] text-accent">
                  {d.slides.length} slides
                </span>
                <h4 className="mt-2 font-pixel text-base font-bold">{d.title}</h4>
                <p className="mt-1 text-sm text-muted-foreground">{d.summary}</p>
                <p className="mt-3 font-pixel text-xs uppercase tracking-[0.12em] text-muted-foreground">
                  Present or save as PDF
                </p>
              </Link>
            ))}
          </div>

          <h3 className="mb-3 font-pixel text-sm uppercase tracking-[0.14em]">Guides and templates</h3>
          <div className="grid gap-3 md:grid-cols-2">
            {resources.map((r: any) => {
              const doc = RESOURCE_DOCS[resourceSlug(r.title)];
              const locked = r.tier_required === "host" && ambassador.tier === "scout";
              return (
                <button
                  key={r.id}
                  type="button"
                  disabled={locked || !doc}
                  onClick={() => doc && setOpenResource(doc)}
                  className="border-2 border-border bg-card p-5 text-left transition-colors hover:border-accent/60 disabled:opacity-60"
                >
                  <span className="font-pixel text-xs uppercase tracking-[0.14em] text-accent">{r.category}</span>
                  <h3 className="mt-2 font-pixel text-base font-bold">{r.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{r.description}</p>
                  <p className="mt-3 font-pixel text-xs uppercase tracking-[0.12em] text-muted-foreground">
                    {locked ? "Unlocks at Host tier" : doc ? "Open" : "Coming soon"}
                  </p>
                </button>
              );
            })}
          </div>

          <ResourceDialog
            open={!!openResource}
            onOpenChange={(v) => !v && setOpenResource(null)}
            doc={openResource}
          />
        </TabsContent>


        <TabsContent value="members" className="mt-6 space-y-6">
          <Panel title={`Your list (${members.length})`}>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="outline" className="rounded-none border-2 font-pixel" onClick={exportMembers}>
                <Download className="mr-2 h-4 w-4" /> Export CSV
              </Button>
              <code className="border-2 border-border px-3 py-2 text-xs">{signupLink}</code>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b-2 border-border text-left font-pixel text-xs uppercase tracking-[0.12em]">
                    <th className="py-2">Email</th>
                    <th>Name</th>
                    <th>Source</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {members.map((m: any) => (
                    <tr key={m.id} className="border-b border-border/60">
                      <td className="py-2">{m.email}</td>
                      <td>{m.name || "-"}</td>
                      <td>{m.source}</td>
                      <td>{new Date(m.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </TabsContent>

        <TabsContent value="credits" className="mt-6 space-y-6">

          <Panel title="Your credit allowance">
            <div className="flex flex-wrap gap-8">
              <CreditTotal label="Granted" value={creditBalance?.credits_granted ?? 0} />
              <CreditTotal label="Claimed by attendees" value={creditBalance?.credits_used ?? 0} />
              <CreditTotal
                label="Left to hand out"
                value={(creditBalance?.credits_granted ?? 0) - (creditBalance?.credits_used ?? 0)}
                highlight
              />
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              The SUMMON team gives you credits to hand out at your events. Ask us for a code when your
              event is approved, then share it with the room. Each person can claim it once.
            </p>
          </Panel>
          <Panel title="Your codes">
            {myCodes.length === 0 ? (
              <p className="text-sm text-muted-foreground">No codes yet.</p>
            ) : (
              <div className="space-y-2">
                {myCodes.map((c) => (
                  <CodeRow key={c.id} code={c} />
                ))}
              </div>
            )}
          </Panel>
        </TabsContent>

        <TabsContent value="rewards" className="mt-6 space-y-6">
          <Panel title="How points work">

            <ul className="grid gap-2 sm:grid-cols-2">
              {POINT_RULES.map((r) => (
                <li key={r.action} className="flex justify-between border-2 border-border px-4 py-2 text-sm">
                  <span>{r.label}</span>
                  <span className="font-pixel text-accent">+{r.points}</span>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Tiers and perks">
            <div className="grid gap-4 md:grid-cols-2">
              {TIERS.map((t) => (
                <div
                  key={t.key}
                  className={`border-2 p-5 ${
                    ambassador.tier === t.key ? "border-accent bg-accent/10" : "border-border"
                  }`}
                >
                  <h3 className="font-pixel text-lg font-bold">{t.label}</h3>
                  <p className="mt-1 text-xs uppercase tracking-[0.12em] text-muted-foreground">
                    {t.min} points
                  </p>
                  <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
                    {t.perks.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Panel>
          <Panel title="Your points history">
            {ledger.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nothing yet. Host your first event and upload the recap.
              </p>
            ) : (
              <ul className="space-y-2">
                {ledger.map((l: any) => (
                  <li key={l.id} className="flex justify-between border-b border-border/60 py-2 text-sm">
                    <span>{l.note || l.action}</span>
                    <span className="font-pixel text-accent">+{l.points}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Stat({ label, value, icon: Icon }: { label: string; value: number; icon: any }) {
  return (
    <div className="border-2 border-border bg-card p-4">
      <Icon className="h-4 w-4 text-accent" />
      <p className="mt-2 font-pixel text-2xl font-bold">{value}</p>
      <p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-2 border-border bg-card p-6">
      <h2 className="mb-4 font-pixel text-lg font-bold">{title}</h2>
      {children}
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="font-pixel text-xs uppercase tracking-[0.14em]">{label}</Label>
      <div className="mt-2">{children}</div>
    </div>
  );
}

function CreditTotal({ label, value, highlight }: { label: string; value: number; highlight?: boolean }) {
  return (
    <div>
      <p className="font-pixel text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
      <p className={`font-pixel text-2xl font-bold ${highlight ? "text-accent" : ""}`}>{value}</p>
    </div>
  );
}
