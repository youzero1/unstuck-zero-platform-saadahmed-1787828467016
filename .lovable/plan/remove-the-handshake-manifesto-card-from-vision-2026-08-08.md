# Remove the handshake manifesto card from /vision

## Goal
Delete the orange-bordered card that reads "The magic is not replacing people..." from `src/pages/Vision.tsx` so the page flows directly from the hero into the "What we believe" scroll-reveal section.

## Why
- The card restates the same human-infrastructure message already expressed in the hero headline and body.
- Removing it reduces repetition and makes the "What we believe" section more prominent.
- The page will feel shorter and less cluttered.

## Changes
1. In `src/pages/Vision.tsx`:
   - Remove the `<section>` block at lines 77–87 (the `rounded-lg border border-accent/30 bg-accent/10 ...` card).
   - Remove the unused `Handshake` import from the `lucide-react` import.
2. Run a build/typecheck to confirm no errors.
3. Visually verify the `/vision` preview still renders cleanly.

## Out of scope
- No changes to the hero text, ASCII faces backdrop, or "What we believe" content.
- No navigation or CTA changes.
