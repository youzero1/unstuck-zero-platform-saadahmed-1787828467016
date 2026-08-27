import { useRef, useState } from "react";
import { Check, ChevronDown, FileText } from "lucide-react";

interface DocumentAcknowledgementProps {
  id: string;
  title: string;
  version?: string;
  body: string;
  acknowledged: boolean;
  onAcknowledge: (id: string) => void;
}

/**
 * A single legal document: collapsible, must be opened and scrolled to the end
 * before its acknowledgement checkbox unlocks.
 */
export default function DocumentAcknowledgement({
  id,
  title,
  version,
  body,
  acknowledged,
  onAcknowledge,
}: DocumentAcknowledgementProps) {
  const [open, setOpen] = useState(false);
  const [read, setRead] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 12) setRead(true);
  };

  const handleOpen = () => {
    setOpen((v) => {
      const next = !v;
      if (next) {
        requestAnimationFrame(() => {
          const el = scrollRef.current;
          if (el && el.scrollHeight <= el.clientHeight + 12) setRead(true);
        });
      }
      return next;
    });
  };

  return (
    <div className={`rounded-md border bg-muted/20 ${acknowledged ? "border-accent/40" : "border-border"}`}>
      <button type="button" onClick={handleOpen} className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left">
        <span className="flex min-w-0 items-center gap-2 text-sm font-medium text-foreground">
          {acknowledged ? (
            <Check className="h-3.5 w-3.5 shrink-0 text-accent" />
          ) : (
            <FileText className="h-3.5 w-3.5 shrink-0 text-accent" />
          )}
          <span className="truncate">{title}</span>
          {version && <span className="font-mono text-[10px] text-muted-foreground">{version}</span>}
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="border-t border-border">
          <div
            ref={scrollRef}
            onScroll={handleScroll}
            className="max-h-56 overflow-y-auto whitespace-pre-wrap px-3 py-3 text-[13px] leading-6 text-foreground/90"
          >
            {body || "Not specified"}
          </div>
          <label
            className={`flex items-start gap-2 border-t border-border px-3 py-2.5 text-xs ${
              read ? "cursor-pointer text-foreground" : "cursor-not-allowed text-muted-foreground"
            }`}
          >
            <input
              type="checkbox"
              disabled={!read}
              checked={acknowledged}
              onChange={() => onAcknowledge(id)}
              className="mt-0.5 h-4 w-4 accent-current"
            />
            <span>
              {read
                ? `I have read and agree to "${title}".`
                : "Scroll to the end of this document to enable acceptance."}
            </span>
          </label>
        </div>
      )}
    </div>
  );
}
