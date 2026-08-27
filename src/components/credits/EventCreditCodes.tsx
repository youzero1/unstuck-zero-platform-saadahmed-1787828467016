import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Copy, Ticket } from "lucide-react";
import {
  useCreditCodes,
  useCreateCreditCode,
  useExpireCreditCode,
  isCodeLive,
  type CreditCode,
} from "@/hooks/useCreditCodes";

/** Admin tool: hand out a credit code that attendees of one event can claim. */
export default function EventCreditCodes({
  eventId,
  ambassadorId,
  eventTitle,
}: {
  eventId: string;
  ambassadorId?: string | null;
  eventTitle: string;
}) {
  const { data: codes = [] } = useCreditCodes(eventId);
  const create = useCreateCreditCode();
  const expire = useExpireCreditCode();
  const [credits, setCredits] = useState("50");
  const [people, setPeople] = useState("25");
  const [expiresAt, setExpiresAt] = useState("");
  const [custom, setCustom] = useState("");

  const submit = async () => {
    const c = Number(credits);
    const p = Number(people);
    if (!c || c <= 0 || !p || p <= 0) {
      toast.error("Enter how many credits each person gets and how many people can claim it.");
      return;
    }
    try {
      const row = await create.mutateAsync({
        credits: c,
        maxUses: p,
        label: eventTitle,
        eventId,
        ambassadorId: ambassadorId ?? null,
        expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
        code: custom.trim() || null,
      });
      toast.success(`Code ${row.code} is ready to share`);
      setCustom("");
    } catch (e: any) {
      toast.error(e?.message || "Could not create the code");
    }
  };

  return (
    <div className="mt-4 border-2 border-dashed border-border p-4">
      <p className="flex items-center gap-2 font-pixel text-xs uppercase tracking-[0.14em] text-accent">
        <Ticket className="h-4 w-4" /> Attendee credits
      </p>
      <p className="mt-1 text-xs text-muted-foreground">
        Create one code the ambassador shares at the event. Each person can claim it once.
      </p>

      <div className="mt-3 grid gap-3 sm:grid-cols-4">
        <Field label="Credits each">
          <Input value={credits} onChange={(e) => setCredits(e.target.value)} inputMode="numeric" className="rounded-none border-2" />
        </Field>
        <Field label="How many people">
          <Input value={people} onChange={(e) => setPeople(e.target.value)} inputMode="numeric" className="rounded-none border-2" />
        </Field>
        <Field label="Expires (optional)">
          <Input type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} className="rounded-none border-2" />
        </Field>
        <Field label="Custom code (optional)">
          <Input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="AUTO" className="rounded-none border-2 uppercase" />
        </Field>
      </div>

      <Button
        className="mt-3 rounded-none border-2 border-foreground bg-accent font-pixel text-accent-foreground"
        disabled={create.isPending}
        onClick={submit}
      >
        {create.isPending ? "Creating..." : "Create attendee code"}
      </Button>

      {codes.length > 0 && (
        <div className="mt-4 space-y-2">
          {codes.map((c) => (
            <CodeRow key={c.id} code={c} onExpire={() => expire.mutate(c.id)} />
          ))}
        </div>
      )}
    </div>
  );
}

export function CodeRow({ code, onExpire }: { code: CreditCode; onExpire?: () => void }) {
  const live = isCodeLive(code);
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-2 border-border p-3">
      <div>
        <div className="flex items-center gap-2">
          <code className="font-pixel text-sm">{code.code}</code>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(code.code);
              toast.success("Code copied");
            }}
            className="text-muted-foreground hover:text-accent"
            aria-label={`Copy ${code.code}`}
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          {code.credits} credits each · {code.uses} of {code.max_uses} claimed
          {code.expires_at ? ` · expires ${new Date(code.expires_at).toLocaleDateString()}` : ""}
          {code.ambassadors?.display_name ? ` · ${code.ambassadors.display_name}` : ""}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <span
          className={`border-2 px-2 py-1 font-pixel text-xs uppercase tracking-[0.12em] ${
            live ? "border-accent/40 text-accent" : "border-border text-muted-foreground"
          }`}
        >
          {live ? "Live" : code.status === "expired" ? "Expired" : "Used up"}
        </span>
        {live && onExpire && (
          <Button variant="outline" className="rounded-none border-2 font-pixel text-xs" onClick={onExpire}>
            Expire now
          </Button>
        )}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="font-pixel text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{label}</Label>
      <div className="mt-1">{children}</div>
    </div>
  );
}
