import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { CalendarCheck, Download, ExternalLink, UserCheck, UserPlus } from "lucide-react";

export type RsvpInsight = {
  rsvp_id: string;
  name: string;
  email: string;
  note: string | null;
  rsvp_at: string;
  has_account: boolean;
  account_created_at: string | null;
  account_age_days: number | null;
  credits_balance: number | null;
  credits_used: number | null;
  events_registered: number | null;
  events_attended: number | null;
  codes_redeemed: { code: string; credits: number; redeemed_at: string }[];
  projects: {
    id: string;
    name: string;
    slug: string | null;
    visibility: string | null;
    published_at: string | null;
    preview_url: string | null;
    deployed_url: string | null;
    updated_at: string | null;
  }[];
};

export function useRsvpInsights(eventId?: string) {
  return useQuery({
    queryKey: ["ambassador", "rsvp-insights", eventId],
    enabled: !!eventId,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("event_rsvp_insights" as any, {
        p_event_id: eventId!,
      });
      if (error) throw error;
      return ((data as any[]) || []) as RsvpInsight[];
    },
  });
}

function accountAge(days: number | null) {
  if (days === null || days === undefined) return "";
  if (days < 1) return "joined today";
  if (days === 1) return "1 day on SUMMON";
  if (days < 60) return `${days} days on SUMMON`;
  const months = Math.round(days / 30);
  if (months < 24) return `${months} months on SUMMON`;
  return `${Math.round(days / 365)} years on SUMMON`;
}

function projectUrl(p: RsvpInsight["projects"][number]) {
  if (p.deployed_url) return p.deployed_url;
  if (p.preview_url) return p.preview_url;
  if (p.slug && p.published_at) return `${window.location.origin}/p/${p.slug}`;
  return null;
}

export default function EventRegistrations({
  eventId,
  eventSlug,
}: {
  eventId: string;
  eventSlug: string;
}) {
  const { data: rows = [], isLoading, error } = useRsvpInsights(eventId);

  const exportCsv = () => {
    const csv = [
      ["Name", "Email", "Note", "Has account", "Account age (days)", "Credits left", "Credits used", "Events registered", "Events attended", "Codes", "Projects"],
      ...rows.map((r) => [
        r.name,
        r.email,
        r.note || "",
        r.has_account ? "yes" : "no",
        r.account_age_days ?? "",
        r.credits_balance ?? "",
        r.credits_used ?? "",
        r.events_registered ?? "",
        r.events_attended ?? "",
        (r.codes_redeemed || []).map((c) => c.code).join(" "),
        (r.projects || []).map((p) => projectUrl(p) || p.name).join(" "),
      ]),
    ]
      .map((line) => line.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `${eventSlug}-registrations.csv`;
    a.click();
  };

  const withAccount = rows.filter((r) => r.has_account).length;

  return (
    <section className="mt-6 border-2 border-border bg-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-pixel text-lg font-bold">Registrations ({rows.length})</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {withAccount} already have a SUMMON account, {rows.length - withAccount} are new.
          </p>
        </div>
        <Button variant="outline" className="rounded-none border-2 font-pixel" onClick={exportCsv}>
          <Download className="mr-2 h-4 w-4" /> Export
        </Button>
      </div>

      {isLoading && <p className="mt-4 text-sm text-muted-foreground">Loading...</p>}
      {error && (
        <p className="mt-4 text-sm text-destructive">Could not load registrations right now.</p>
      )}
      {!isLoading && rows.length === 0 && (
        <p className="mt-4 text-sm text-muted-foreground">Nobody has registered yet.</p>
      )}

      <div className="mt-4 space-y-3">
        {rows.map((r) => (
          <div key={r.rsvp_id} className="border-2 border-border p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-pixel text-sm font-bold">{r.name}</p>
                <p className="text-xs text-muted-foreground">{r.email}</p>
                {r.note && <p className="mt-1 text-sm text-muted-foreground">{r.note}</p>}
              </div>
              <span
                className={`inline-flex items-center gap-2 border-2 px-3 py-1 font-pixel text-[10px] uppercase tracking-[0.14em] ${
                  r.has_account ? "border-accent text-accent" : "border-border text-muted-foreground"
                }`}
              >
                {r.has_account ? <UserCheck className="h-3 w-3" /> : <UserPlus className="h-3 w-3" />}
                {r.has_account ? accountAge(r.account_age_days) : "No account yet"}
              </span>
            </div>

            <div className="mt-2">
              <span className="inline-flex items-center gap-2 border-2 border-border px-3 py-1 font-pixel text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                <CalendarCheck className="h-3 w-3" />
                {r.events_attended ?? 0} events attended
                {(r.events_registered ?? 0) > (r.events_attended ?? 0)
                  ? ` · ${r.events_registered} signed up`
                  : ""}
              </span>
            </div>

            {r.has_account && (
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <Stat label="Credits left" value={String(r.credits_balance ?? 0)} />
                <Stat label="Credits used" value={String(r.credits_used ?? 0)} />
                <Stat label="Events attended" value={String(r.events_attended ?? 0)} />
                <Stat
                  label="Codes redeemed"
                  value={
                    r.codes_redeemed?.length
                      ? r.codes_redeemed.map((c) => c.code).join(", ")
                      : "None"
                  }
                />
              </div>
            )}

            {r.has_account && (
              <div className="mt-3">
                <p className="font-pixel text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                  What they built
                </p>
                {r.projects?.length ? (
                  <ul className="mt-2 space-y-1">
                    {r.projects.slice(0, 5).map((p) => {
                      const url = projectUrl(p);
                      return (
                        <li key={p.id} className="flex items-center justify-between gap-3 text-sm">
                          <span>{p.name}</span>
                          {url ? (
                            <a
                              href={url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-accent underline"
                            >
                              Preview <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : (
                            <span className="text-xs text-muted-foreground">Not shared publicly</span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="mt-1 text-sm text-muted-foreground">Nothing built yet.</p>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-2 border-border px-3 py-2">
      <p className="font-pixel text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
      <p className="text-sm">{value}</p>
    </div>
  );
}
