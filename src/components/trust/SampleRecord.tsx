import { useState } from "react";
import { ChevronDown, FileText, ListTree, ReceiptText, ScrollText } from "lucide-react";

/**
 * One expandable sample of a real work record, rendered from the same shapes the
 * app produces, so it can never drift from what a session actually creates.
 */

const MASTER_SAMPLE = `SUMMON Developer Master Agreement v1
Signed once by:   Alex Rivera
Signed on:        14 July 2026
Clause versions:  nda@v1, ip@v1, warranty@v1, liability@v1,
                  contractor@v1, nonsolicit@v1, platform@v1, governing@v1

Covers confidentiality, ownership of the work, warranties,
liability limits and independent contractor status for every
job this person takes from now on.`;

const TASK_ORDER_SAMPLE = `Task order  TO-8F31
Under:      Developer Master Agreement v1 (signed 14 July 2026)

Scope             Fix checkout total ignoring discount codes
Acceptance        Discount applies at checkout and in the receipt email
Fee               600 credits
Accepted by       Alex Rivera, developer, 2 Aug 2026 18:42 UTC
Accepted by       Dana Cole, client, 2 Aug 2026 18:40 UTC

Confidentiality, IP assignment and liability terms are inherited
from the master agreement. Nothing is re-signed for this job.`;

const AUDIT_SAMPLE = `seq  event                      hash (first 12)
001  task_order_created         9f2a41c7b0e3
002  task_order_accepted        4c81de07aa96
003  session_started            b7305f1ed2ca
004  file_changed  src/cart.ts  1de99c4a7b02
005  session_completed          77a0b5cc31fe
006  client_approved            e412ab8d90c5

Each line stores the hash of the line before it, so removing or
editing any event breaks every hash after it.`;

const RECEIPT_SAMPLE = `Verification receipt  SM-4QK7-2P9D
Session               2 Aug 2026
Events recorded       6
Root hash             e412ab8d90c5f7431b0a...c9
Issued                2 Aug 2026 19:15 UTC

Anyone with this ID can look the record up and confirm the
root hash still matches the events.`;

const SAMPLES = [
  { id: "master", icon: ScrollText, title: "Master agreement", caption: "Signed once per person", body: MASTER_SAMPLE },
  { id: "task", icon: FileText, title: "Task order", caption: "One per job, inherits the master", body: TASK_ORDER_SAMPLE },
  { id: "audit", icon: ListTree, title: "Audit log", caption: "Every event, hash-chained", body: AUDIT_SAMPLE },
  { id: "receipt", icon: ReceiptText, title: "Verification receipt", caption: "Public proof you can check", body: RECEIPT_SAMPLE },
];

export default function SampleRecord() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(SAMPLES[0]!.id);
  const current = SAMPLES.find((s) => s.id === active)!;

  return (
    <section className="px-6 pb-16">
      <div className="mx-auto max-w-5xl rounded-lg border border-border bg-card">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
        >
          <div>
            <h2 className="font-pixel text-lg font-bold">See a real record</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              The four documents a finished session leaves behind, end to end.
            </p>
          </div>
          <ChevronDown className={`h-5 w-5 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
        </button>

        {open && (
          <div className="border-t border-border p-6">
            <div className="flex flex-wrap gap-2">
              {SAMPLES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActive(s.id)}
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active === s.id
                      ? "border-accent/50 bg-accent/10 text-accent"
                      : "border-border text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <s.icon className="h-3.5 w-3.5" />
                  {s.title}
                </button>
              ))}
            </div>

            <p className="mt-4 text-sm text-muted-foreground">{current.caption}</p>
            <pre className="mt-3 overflow-x-auto rounded-lg border border-border bg-muted/30 p-5 font-mono text-[12px] leading-6 text-foreground/90">
              {current.body}
            </pre>
          </div>
        )}
      </div>
    </section>
  );
}
