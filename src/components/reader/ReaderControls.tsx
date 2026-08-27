import { BookOpenText, RotateCcw, Type } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Slider } from "@/components/ui/slider";
import { useReader } from "@/contexts/ReaderContext";
import {
  FONT_LABELS,
  SIZE_LABELS,
  SIZE_STEPS,
  type ReaderContrast,
  type ReaderFont,
  type ReaderLeading,
  type ReaderMeasure,
} from "@/lib/reader/preferences";

export default function ReaderControls() {
  const { prefs, update, toggle, reset } = useReader();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          aria-label="Reading settings"
          className={`inline-flex min-h-9 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium shadow-xs backdrop-blur transition-colors ${
            prefs.enabled
              ? "border-accent bg-accent/15 text-accent"
              : "border-border bg-background/85 text-muted-foreground hover:text-foreground"
          }`}
        >
          <BookOpenText className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">{prefs.enabled ? "Reader on" : "Reader"}</span>
        </button>
      </PopoverTrigger>

      <PopoverContent align="end" className="w-72 space-y-4 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-pixel text-sm font-bold text-foreground">Reader Mode</p>
            <p className="text-[11px] leading-4 text-muted-foreground">
              Bigger, calmer type for long documents. Saved on this device.
            </p>
          </div>
          <button
            onClick={toggle}
            role="switch"
            aria-checked={prefs.enabled}
            aria-label="Toggle Reader Mode"
            className={`mt-0.5 h-6 w-11 shrink-0 rounded-full border transition-colors ${
              prefs.enabled ? "border-accent bg-accent" : "border-border bg-muted"
            }`}
          >
            <span
              className={`block h-5 w-5 rounded-full bg-background transition-transform ${
                prefs.enabled ? "translate-x-[22px]" : "translate-x-[2px]"
              }`}
            />
          </button>
        </div>

        <div className={prefs.enabled ? "space-y-4" : "space-y-4 pointer-events-none opacity-40"}>
          <div>
            <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Typeface</p>
            <ToggleGroup
              type="single"
              value={prefs.font}
              onValueChange={(v) => v && update({ font: v as ReaderFont })}
              className="justify-start gap-1"
            >
              {(Object.keys(FONT_LABELS) as ReaderFont[]).map((f) => (
                <ToggleGroupItem key={f} value={f} aria-label={`${FONT_LABELS[f]} typeface`} className="h-8 px-3 text-xs">
                  {FONT_LABELS[f]}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Text size</p>
              <span className="flex items-center gap-1 text-[11px] text-foreground">
                <Type className="h-3 w-3" aria-hidden="true" />
                {SIZE_LABELS[prefs.size]}
              </span>
            </div>
            <Slider
              value={[prefs.size]}
              min={0}
              max={SIZE_STEPS.length - 1}
              step={1}
              onValueChange={([v]) => v !== undefined && update({ size: v })}
              aria-label="Text size"
            />
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Line spacing</p>
            <ToggleGroup
              type="single"
              value={prefs.leading}
              onValueChange={(v) => v && update({ leading: v as ReaderLeading })}
              className="justify-start gap-1"
            >
              <ToggleGroupItem value="normal" className="h-8 px-3 text-xs">Normal</ToggleGroupItem>
              <ToggleGroupItem value="relaxed" className="h-8 px-3 text-xs">Relaxed</ToggleGroupItem>
            </ToggleGroup>
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Column width</p>
            <ToggleGroup
              type="single"
              value={prefs.measure}
              onValueChange={(v) => v && update({ measure: v as ReaderMeasure })}
              className="justify-start gap-1"
            >
              <ToggleGroupItem value="comfortable" className="h-8 px-3 text-xs">Comfortable</ToggleGroupItem>
              <ToggleGroupItem value="wide" className="h-8 px-3 text-xs">Wide</ToggleGroupItem>
            </ToggleGroup>
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Contrast</p>
            <ToggleGroup
              type="single"
              value={prefs.contrast}
              onValueChange={(v) => v && update({ contrast: v as ReaderContrast })}
              className="justify-start gap-1"
            >
              <ToggleGroupItem value="default" className="h-8 px-3 text-xs">Default</ToggleGroupItem>
              <ToggleGroupItem value="high" className="h-8 px-3 text-xs">High</ToggleGroupItem>
            </ToggleGroup>
          </div>

          <button
            onClick={reset}
            className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" /> Reset reading settings
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
