# Simplify the Trust page to header-only cards

## Goal
Reduce cognitive overload on `/trust` by stripping the timeline cards and supporting sections down to their headers — icon, step number, and title only — and applying the same header-first treatment to the rest of the page.

## What will change

### 1. Timeline cards (`src/components/trust/TimelineNode.tsx`, `src/components/trust/TrustTimeline.tsx`)
- Remove the descriptive paragraph from each of the 8 phases.
- Remove the monospace hash proof line (`H(...)`, `hash ...`) from each card.
- Remove the `hashLinks` between cards.
- Keep: icon, `01`–`08` number, title, alternating left/right layout, scroll-driven line animation.
- Compact the card padding/spacing since content is now much shorter.

### 2. Supporting sections (`src/pages/Trust.tsx`)
- "What feeds the chain" and "How project code is protected": remove the lead paragraph and convert the checklist into a header-only grid (icon + title per item, no body text), or remove the lists entirely if they feel redundant after the timeline is stripped.
- "Smart-contract verification..." block: reduce to a headline + CTA, removing the two paragraphs of explanatory text.
- "Trust is part of the bigger vision" block: reduce to headline + CTA, removing the body paragraph.

### 3. Optional cleanup
- If `HashLink` is no longer used anywhere after removing the between-card hash chips, delete `src/components/trust/HashLink.tsx`.

## Outcome
A much lighter Trust page that communicates the trust workflow at a glance: 8 titled steps, clean alternating timeline, and minimal supporting copy.

## Verification
- `tsc --noEmit` passes.
- `/trust` renders without errors and the timeline cards show only icon, number, and title.
