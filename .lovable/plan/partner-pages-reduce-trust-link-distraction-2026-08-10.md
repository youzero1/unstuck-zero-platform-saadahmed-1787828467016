# Partner pages: reduce trust-link distraction

## Problem
The partner landing page and each program detail page currently show a prominent "See the Trust Layer" / "See how records work" link that competes with the primary conversion goal (start a partnership or enter a cohort code). This pulls visitors out of the partnership flow before they have decided to apply.

## Goal
Keep trust content available for visitors who want it, but remove the competing CTA from the partner conversion path so the pages feel focused and clean.

## Changes

1. **Partner landing page (`src/pages/Partners.tsx`)**
   - Remove the "See the Trust Layer" link from the bottom opportunity section.
   - Keep the section copy that explains outcomes, but make it a single statement with no outbound link.

2. **Partner program detail page (`src/pages/PartnerProgram.tsx`)**
   - Replace the secondary "See how records work" button with a cohort-code entry path: "I have a cohort code".
   - Keep the primary "Start a partnership" CTA.
   - Add a short inline trust sentence inside the "What you get" list (e.g., "Every engagement is backed by signed records and audit receipts") so trust is communicated without leaving the page.

3. **Trust page (`src/pages/Trust.tsx`)**
   - No changes. The Trust page remains reachable from the main nav and the program detail context if a partner explicitly wants to read it.

## Out of scope
- No changes to the Trust page content or components.
- No changes to the partnership application form or backend.
