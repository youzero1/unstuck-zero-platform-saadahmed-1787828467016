# Polish the "Prompting → Human" Breakout Animation

## Goal
Improve the visual polish and narrative clarity of the existing `HumanBreakoutHero` canvas animation while keeping the retro grid. Make the moment the text changes from **"PROMPTING IS ALL YOU NEED"** to **"HUMAN IS ALL YOU NEED"** feel physical and earned — pixels break off and reassemble rather than suddenly glitching.

## What we will change

### 1. Physical text transformation
- When the ball clears enough pixels, the remaining "PROMPTING" pixels break away with velocity and rotation.
- They then reassemble into the "HUMAN" letterforms with a spring-like convergence.
- During the morph, stray pixels drift and snap into place so the viewer can literally see the word transform.

### 2. Hit feedback polish
- Each pixel hit emits a tiny 2-4 pixel debris particle that fades out.
- Add a subtle screen shake / flash on large hits to make impacts feel satisfying.
- Paddles glow briefly on contact.

### 3. Atmosphere and lighting
- Keep the grid background but make it subtly pulse with the accent color.
- Add a soft radial glow behind the active text.
- Add a light scanline/CRT overlay to lean into the pixel theme without hurting readability.

### 4. Pacing and hold
- Lengthen the final "HUMAN IS ALL YOU NEED" hold so the payoff lands.
- Add a brief "human layer active" badge reveal at the end (matching the existing UI badge style).
- Slow the reset so the loop feels like a full story, not a jarring restart.

### 5. Bottom caption transition
- Cross-fade the caption from "break the prompt layer" to "verified human judgment online" instead of an instant switch.

## Files to modify
- `src/components/ui/human-breakout-hero.tsx` — main animation logic and rendering.
- `src/pages/Index.tsx` — only if the card wrapper around the animation needs minor spacing or badge adjustments.

## Out of scope
- Replacing the animation with a video or Lottie.
- Changing the overall landing-page layout or section order.
- Adding sound.

## Success check
- Animation still loops smoothly at 60fps on desktop.
- The "PROMPTING → HUMAN" transition is visibly physical (flying/reassembling pixels).
- No new TypeScript errors and the build passes.
