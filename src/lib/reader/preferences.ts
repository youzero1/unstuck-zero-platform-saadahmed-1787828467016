// Reader Mode preferences, persisted per browser so a builder or developer
// sets their reading comfort once and every long-form surface respects it.

export type ReaderFont = "pixel" | "sans" | "serif";
export type ReaderLeading = "normal" | "relaxed";
export type ReaderMeasure = "comfortable" | "wide";
export type ReaderContrast = "default" | "high";

export interface ReaderPreferences {
  /** Reader Mode off means the page renders exactly as it always has. */
  enabled: boolean;
  font: ReaderFont;
  /** 0-3, mapping to the size scale below. */
  size: number;
  leading: ReaderLeading;
  measure: ReaderMeasure;
  contrast: ReaderContrast;
}

export const DEFAULT_READER_PREFERENCES: ReaderPreferences = {
  enabled: false,
  font: "sans",
  size: 1,
  leading: "relaxed",
  measure: "comfortable",
  contrast: "default",
};

export const SIZE_STEPS = ["15px", "17px", "19px", "22px"] as const;
export const SIZE_LABELS = ["Small", "Default", "Large", "Largest"] as const;

export const FONT_STACKS: Record<ReaderFont, string> = {
  pixel: "var(--font-summon)",
  sans: "'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif",
  serif: "'Source Serif 4', Georgia, 'Times New Roman', serif",
};

export const FONT_LABELS: Record<ReaderFont, string> = {
  pixel: "Pixel",
  sans: "Sans",
  serif: "Serif",
};

export const LEADING_VALUES: Record<ReaderLeading, string> = {
  normal: "1.6",
  relaxed: "1.85",
};

export const MEASURE_VALUES: Record<ReaderMeasure, string> = {
  comfortable: "66ch",
  wide: "100%",
};

const STORAGE_KEY = "summon.reader.prefs.v1";

export function loadReaderPreferences(): ReaderPreferences {
  if (typeof window === "undefined") return DEFAULT_READER_PREFERENCES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_READER_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<ReaderPreferences>;
    return {
      ...DEFAULT_READER_PREFERENCES,
      ...parsed,
      size: Math.min(SIZE_STEPS.length - 1, Math.max(0, Number(parsed.size ?? DEFAULT_READER_PREFERENCES.size))),
    };
  } catch {
    return DEFAULT_READER_PREFERENCES;
  }
}

export function saveReaderPreferences(prefs: ReaderPreferences) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Storage can be unavailable (private mode); reading still works in-session.
  }
}

/** CSS custom properties applied to a reader surface container. */
export function readerStyle(prefs: ReaderPreferences): React.CSSProperties {
  return {
    ["--reader-font" as string]: FONT_STACKS[prefs.font],
    ["--reader-size" as string]: SIZE_STEPS[prefs.size] ?? SIZE_STEPS[1],
    ["--reader-leading" as string]: LEADING_VALUES[prefs.leading],
    ["--reader-measure" as string]: MEASURE_VALUES[prefs.measure],
    ["--reader-fg" as string]:
      prefs.contrast === "high" ? "hsl(var(--foreground))" : "hsl(var(--foreground) / 0.88)",
  };
}
