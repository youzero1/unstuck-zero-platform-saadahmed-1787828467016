import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { GLOSSARY_REGEX, lookupTerm, type GlossaryEntry } from "@/lib/academy/glossary";

// Only the first mention of a term inside one lesson gets underlined, so the
// text does not turn into a wall of links.
const SeenContext = createContext<Set<string> | null>(null);

export function GlossaryScope({ children }: { children: ReactNode }) {
  const seen = useRef(new Set<string>());
  return <SeenContext.Provider value={seen.current}>{children}</SeenContext.Provider>;
}

function TermChip({ word, entry }: { word: string; entry: GlossaryEntry }) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          onMouseEnter={() => setOpen(true)}
          onMouseLeave={() => setOpen(false)}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          className="cursor-help rounded-[2px] font-medium text-foreground underline decoration-accent/60 decoration-dotted decoration-2 underline-offset-4 transition-colors hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
          aria-label={`What does ${entry.term} mean?`}
        >
          {word}
        </button>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="start"
        sideOffset={8}
        onOpenAutoFocus={(e) => e.preventDefault()}
        className="w-72 border-border bg-popover p-4"
      >
        <p className="font-pixel text-xs font-bold uppercase tracking-[0.12em] text-accent">{entry.term}</p>
        <p className="mt-2 font-sans text-[13.5px] leading-6 text-foreground/85">{entry.definition}</p>
      </PopoverContent>
    </Popover>
  );
}

/**
 * Renders plain lesson text, wrapping any technical jargon in a hover/tap
 * definition popover.
 */
export default function GlossaryText({ text }: { text: string }) {
  const seen = useContext(SeenContext);

  const parts = useMemo(() => {
    const out: ReactNode[] = [];
    let last = 0;
    let key = 0;
    const re = new RegExp(GLOSSARY_REGEX.source, "gi");
    let match: RegExpExecArray | null;

    while ((match = re.exec(text)) !== null) {
      const word = match[0];
      const entry = lookupTerm(word);
      const id = entry?.term.toLowerCase();
      if (!entry || !id) continue;
      if (seen && seen.has(id)) continue;
      seen?.add(id);

      if (match.index > last) out.push(text.slice(last, match.index));
      out.push(<TermChip key={`g-${key++}`} word={word} entry={entry} />);
      last = match.index + word.length;
    }

    if (last < text.length) out.push(text.slice(last));
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  return <>{parts}</>;
}
