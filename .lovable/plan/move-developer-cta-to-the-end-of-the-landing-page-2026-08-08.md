# Move Developer CTA to the end of the landing page

## Recommendation
Yes — move the "Are you a developer?" CTA section to the end of the page, just before the footer.

## Why
- The landing page's primary audience is builders/users. The current flow (Hero → Human layer → Chrome extension → Final CTA) builds toward a builder conversion.
- The developer CTA interrupts that builder arc when it appears between the Human layer and Chrome extension sections.
- Placing it after the Final CTA lets the page fully sell the builder experience first, then offer a clear secondary path for developers without competing with the main message.
- It also avoids a developer-focused button stealing attention from "Get Started Free" / "Join the Waitlist" at the bottom of the page.

## What will change
1. In `src/pages/Index.tsx`, relocate the `{/* ═══ Developer CTA ═══ */}` block so it sits immediately before the `{/* ═══ Footer ═══ */}` block.
2. Keep all existing content, styling, and the `id="developers"` anchor intact so footer/nav links still work.
3. No other sections or functionality will be touched.

## Outcome
The page flow becomes:
Hero → Human layer → Chrome extension → Final CTA (builder conversion) → Developer CTA (secondary conversion) → Footer.
