# Trust Page — Scroll-Driven Workflow Timeline

## Goal
Replace the current `/trust` wall of text with a visual, scroll-driven workflow that shows how the SUMMON trust layer works as a sequence: summon → bind terms → accept → work → hash → receipt → verify.

## Design direction
- **Structure:** Vertical timeline, desktop-centered with alternating left/right nodes, mobile single-column.
- **Connector:** A brand-orange vertical line that fills as the user scrolls. Between each phase node sits a dedicated SHA-256 hash-link node showing the chained hash output, so the cryptographic chain is a visible part of the timeline.
- **Aesthetic:** Pixel/retro on-brand: pixel icons, monospace hash text, card surfaces, subtle glow on active nodes. Hash-link nodes look like compact code blocks.
- **Motion:** Scroll-driven reveals (Framer Motion `useScroll` + `whileInView`). Line draws downward; phase nodes scale/fade in; hash-link nodes type out. Full `prefers-reduced-motion` fallback to static.

## Page sections
1. **Hero + live demo** — Short headline/subhead + the existing example work-pack card + compact receipt verifier.
2. **Trust timeline** — alternating phase nodes and SHA-256 hash-link nodes:
   - Phase: Start the session
   - Hash link: `H(session_id + timestamp)`
   - Phase: Bind the work pack
   - Hash link: `H(scope + budget + criteria + prev_hash)`
   - Phase: Accept NDA + IP terms
   - Hash link: `H(acknowledgements + signatures + prev_hash)`
   - Phase: Developer joins live session
   - Hash link: `H(developer_id + handoff_time + prev_hash)`
   - Phase: Work happens (commits, PRs, tasks)
   - Hash link: `H(event_payload + prev_hash)`
   - Phase: Events hashed and chained
   - Hash link: `H(merkle_root(events) + terms_hash)`
   - Phase: Receipt issued and sealed
   - Hash link: `root_hash` (public receipt ID)
   - Phase: Verify anytime
3. **What the audit log tracks** — Keep as a concise list, but reframe as the "data that feeds the chain."
4. **Code protection** — Keep as a concise list.
5. **Final verifier CTA** — Large input + "Check receipt" button, with copy tying back to the timeline.
6. **Vision link** — Minimal closing card linking to `/vision`.

## Components to create
- `src/components/trust/TrustTimeline.tsx` — main scroll-driven timeline container.
- `src/components/trust/TimelineNode.tsx` — individual phase node with icon, title, copy, and optional proof detail.
- `src/components/trust/HashLink.tsx` — connector segment showing a truncated hash string.
- `src/components/trust/TrustHero.tsx` — hero + example work-pack card + compact verifier.
- `src/components/trust/TrustVerifierCTA.tsx` — bottom verifier section.

## Components to update
- `src/pages/Trust.tsx` — replace existing static sections with the new timeline-driven layout; keep route and data constants.

## Technical notes
- Use Framer Motion (already in project) for scroll progress and in-view animations.
- No backend changes; page remains static/marketing.
- Preserve semantic HTML, single H1, and existing SEO metadata.
- Ensure timeline is fully readable without animation (`prefers-reduced-motion`).

## Acceptance criteria
- `/trust` renders as a scroll-driven workflow timeline.
- Each of the 8 phases is visible and readable on desktop and mobile.
- The connecting line animates/fills on scroll.
- Hash snippets appear between nodes.
- Top verifier demo and bottom verifier CTA both work and route to `/verify/:id`.
- Reduced-motion users see a static, fully-readable version.
- Build passes with no errors.
