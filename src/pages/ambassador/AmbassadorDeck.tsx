import { useEffect, useMemo, useState } from "react";
import { useParams } from "@tanstack/react-router";
import { Link } from "@/lib/router-compat";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Download,
  Printer,
  NotebookPen,
} from "lucide-react";
import { useMyAmbassador } from "@/hooks/useAmbassador";
import { DECKS, deckToMarkdown, fillDeckLink, type Slide } from "@/lib/ambassador/decks";

function downloadMd(name: string, body: string) {
  const url = URL.createObjectURL(new Blob([body], { type: "text/markdown" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${name}.md`;
  a.click();
  URL.revokeObjectURL(url);
}

function SlideView({ slide, link, index, total }: { slide: Slide; link: string; index: number; total: number }) {
  return (
    <div className="deck-slide flex aspect-[16/9] w-full flex-col justify-center border-2 border-border bg-card p-8 md:p-14">
      {slide.kicker && (
        <p className="font-pixel text-xs uppercase tracking-[0.2em] text-accent">{slide.kicker}</p>
      )}
      <h2 className="mt-3 font-pixel text-2xl leading-tight font-bold md:text-4xl">
        {fillDeckLink(slide.title, link)}
      </h2>
      {slide.subtitle && (
        <p className="mt-3 text-base text-muted-foreground md:text-lg">
          {fillDeckLink(slide.subtitle, link)}
        </p>
      )}
      {slide.bullets && (
        <ul className="mt-6 space-y-3">
          {slide.bullets.map((b) => (
            <li key={b} className="flex gap-3 text-base md:text-lg">
              <span className="mt-2 h-2 w-2 shrink-0 bg-accent" />
              <span>{fillDeckLink(b, link)}</span>
            </li>
          ))}
        </ul>
      )}
      {slide.quote && (
        <p className="mt-6 border-l-4 border-accent bg-muted/30 p-4 text-base md:text-lg">
          {fillDeckLink(slide.quote, link)}
        </p>
      )}
      <div className="mt-auto flex items-center justify-between pt-6 font-pixel text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
        <span>SUMMON</span>
        <span>
          {index + 1} / {total}
        </span>
      </div>
    </div>
  );
}

export default function AmbassadorDeck() {
  const { deckKey } = useParams({ strict: false }) as { deckKey?: string };
  const { data: ambassador } = useMyAmbassador();
  const deck = deckKey ? DECKS[deckKey] : undefined;
  const [i, setI] = useState(0);
  const [showNotes, setShowNotes] = useState(true);

  const link = useMemo(
    () =>
      ambassador && typeof window !== "undefined"
        ? `${window.location.origin}/a/${ambassador.handle}`
        : "",
    [ambassador],
  );

  useEffect(() => {
    if (!deck) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setI((v) => Math.min(v + 1, deck.slides.length - 1));
      if (e.key === "ArrowLeft") setI((v) => Math.max(v - 1, 0));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [deck]);

  if (!deck) {
    return (
      <div className="p-8">
        <p className="font-pixel text-sm text-muted-foreground">Deck not found.</p>
        <Link to="/ambassador" className="mt-3 inline-block font-pixel text-xs text-accent">
          Back to ambassador center
        </Link>
      </div>
    );
  }

  const slide = deck.slides[Math.min(i, deck.slides.length - 1)] as Slide;

  return (
    <div className="mx-auto max-w-5xl p-6 md:p-10">
      <style>{`
        @media print {
          body * { visibility: hidden; }
          .deck-print, .deck-print * { visibility: visible; }
          .deck-print { position: absolute; inset: 0; }
          .deck-print .deck-slide { page-break-after: always; border-width: 1px; }
          .no-print { display: none !important; }
        }
      `}</style>

      <div className="no-print">
        <Link
          to="/ambassador"
          className="inline-flex items-center gap-2 font-pixel text-xs uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to ambassador center
        </Link>

        <h1 className="mt-5 font-pixel text-3xl font-bold">{deck.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{deck.summary}</p>
        <p className="mt-2 text-xs uppercase tracking-[0.12em] text-accent">
          {deck.audience} · {deck.length}
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <Button
            className="rounded-none border-2 border-accent bg-accent font-pixel text-accent-foreground"
            onClick={() => window.print()}
          >
            <Printer className="mr-2 h-4 w-4" /> Save deck as PDF
          </Button>
          <Button
            variant="outline"
            className="rounded-none border-2 font-pixel"
            onClick={() => downloadMd(deck.key, deckToMarkdown(deck, link))}
          >
            <Download className="mr-2 h-4 w-4" /> Download with notes
          </Button>
          <Button
            variant="outline"
            className="rounded-none border-2 font-pixel"
            onClick={() => setShowNotes((v) => !v)}
          >
            <NotebookPen className="mr-2 h-4 w-4" /> {showNotes ? "Hide" : "Show"} speaker notes
          </Button>
        </div>

        <div className="mt-6">
          <SlideView slide={slide} link={link} index={i} total={deck.slides.length} />
        </div>

        {showNotes && (
          <div className="mt-4 border-2 border-border bg-muted/30 p-4">
            <p className="font-pixel text-xs uppercase tracking-[0.14em] text-accent">Say this</p>
            <p className="mt-2 text-sm text-muted-foreground">{slide.notes}</p>
          </div>
        )}

        <div className="mt-4 flex items-center justify-between">
          <Button
            variant="outline"
            className="rounded-none border-2 font-pixel"
            disabled={i === 0}
            onClick={() => setI((v) => Math.max(v - 1, 0))}
          >
            <ChevronLeft className="mr-2 h-4 w-4" /> Previous
          </Button>
          <div className="flex flex-wrap justify-center gap-1">
            {deck.slides.map((s, idx) => (
              <button
                key={s.title}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => setI(idx)}
                className={`h-2 w-6 border border-border ${idx === i ? "bg-accent" : "bg-transparent"}`}
              />
            ))}
          </div>
          <Button
            variant="outline"
            className="rounded-none border-2 font-pixel"
            disabled={i === deck.slides.length - 1}
            onClick={() => setI((v) => Math.min(v + 1, deck.slides.length - 1))}
          >
            Next <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Print target: every slide, one per page */}
      <div className="deck-print hidden print:block">
        {deck.slides.map((s, idx) => (
          <SlideView key={s.title} slide={s} link={link} index={idx} total={deck.slides.length} />
        ))}
      </div>
    </div>
  );
}
