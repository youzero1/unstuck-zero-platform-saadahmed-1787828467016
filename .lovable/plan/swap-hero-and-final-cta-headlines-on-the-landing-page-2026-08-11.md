# Swap hero and final CTA headlines on the landing page

## Goal
Make the homepage hero immediately say what SUMMON does in four words, and move the current emotional hook to the bottom as the closing statement.

## What will change

In `src/pages/Index.tsx`:

1. **Hero section** (currently "Stuck in AI. Summon a real human.")
   - Replace the H1 with the four-line headline from the bottom CTA:
     - Prompt.
     - Code.
     - Summon.
     - Launch.
   - Keep the accent color and glow on "Summon."
   - Replace the hero subheading with the bottom CTA body copy: "AI builds it. A vetted human fixes it. You ship it, summon help anywhere with the Chrome extension."
   - Keep the existing waitlist CTA button and "Free to join" micro-copy.

2. **Final CTA section** (currently "Prompt. Code. Summon. Launch.")
   - Replace the H2 with the current hero headline: "Stuck in AI. Summon a real human."
   - Replace the body copy with the current hero subheading: "Hit a wall with AI? A vetted developer drops into your live build session in seconds."
   - Keep the existing "Get Started Free" and "Join the Waitlist" buttons and the mascot.

## Out of scope
- No layout changes, no new sections, no animation or styling changes beyond the text swap.
- The "Prompt layer breaks · Human layer comes online" caption under the hero video stays where it is.

## Acceptance criteria
- The hero above the fold reads "Prompt. Code. Summon. Launch."
- The final CTA before the footer reads "Stuck in AI. Summon a real human."
- Both CTAs still render correctly on mobile and desktop.
