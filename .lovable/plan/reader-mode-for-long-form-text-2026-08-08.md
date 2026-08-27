# Reader Mode for long-form text

Good idea, and it fixes a real problem that already exists. Right now the global CSS maps `.font-sans` to the same pixel display font as `.font-pixel`, so every long passage — academy lessons, trust packs, FAQ answers, legal terms, job briefs — renders in Pixelify Sans. That font is great for headings and terrible for reading eight paragraphs of an NDA.

## What gets built

A persistent, per-user Reader Mode that applies to text-heavy surfaces only.

A small floating control (top-right of the reading column) opens a panel with:

- **Font**: Pixel (current default) / Readable sans (Inter) / Serif reading face
- **Text size**: 4 steps, from current size up to roughly 22px body
- **Line height**: Normal / Relaxed
- **Width**: Comfortable (~65 chars) / Wide (current)
- **Contrast**: Default / High contrast (full-strength foreground instead of the `foreground/85` that most body copy uses today)

Settings save to localStorage and apply everywhere Reader Mode is enabled, so a developer sets it once during onboarding and every lesson and legal packet respects it. Nothing changes for users who never touch it — the default is exactly what ships today.

## Where it applies

- Academy lessons, tracks, practice and quiz pages
- Trust pack / legal terms in the job accept flow, plus the standalone Terms, Privacy, Acceptable Use and Developer Terms pages
- FAQ answers
- The job brief column in the full-screen job view
- Security standard and certificate detail text

Marketing pages, the builder, dashboards and the globe/hero stay untouched — Reader Mode is for reading, not for the whole app.

## Legal safety note

Legal text stays byte-identical; only presentation changes. Font size and typeface are not part of the hashed terms content, so the terms hash and acceptance evidence are unaffected.

## Technical approach

- `src/lib/reader/preferences.ts` — typed preference shape, defaults, localStorage load/save.
- `src/contexts/ReaderContext.tsx` — provider holding preferences, mounted once near the app root.
- `src/components/reader/ReaderSurface.tsx` — wrapper that reads preferences and emits CSS custom properties (`--reader-font`, `--reader-size`, `--reader-leading`, `--reader-measure`, `--reader-fg`) plus a `data-reader` attribute on the container.
- `src/components/reader/ReaderControls.tsx` — the floating toggle and settings panel, built from the existing shadcn Popover, ToggleGroup and Slider primitives so keyboard and ARIA behavior come for free.
- `src/index.css` — scoped rules under `[data-reader]` that override the global `.font-sans` pixel mapping for body copy inside a reader surface, and load Inter and one serif face. Headings keep the pixel font so brand identity survives.
- Retrofit existing long-form components (`LessonBlocks`, `JobTermsSection`, FAQ accordion content, legal pages) to consume the reader variables instead of hardcoded `text-[15px] leading-7 text-foreground/85`.
- Respects `prefers-reduced-motion` and does not introduce new color values outside the existing token set except the reader foreground override.
