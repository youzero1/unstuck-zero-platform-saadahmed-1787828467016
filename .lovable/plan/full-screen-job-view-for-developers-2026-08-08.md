# Full-screen job view for developers

Today a developer taps "Review & accept" on a job card and gets a narrow modal (`max-w-xl`) that stacks the whole brief and the entire legal pack into one scrolling column in pixel-font. It reads as a cramped popup, not as a job worth taking. This replaces it with a dedicated full-screen job page built to make a developer feel informed, confident, and clearly paid.

## What the developer sees

A real page at `/dev-portal/job/:requestId` — openable, refreshable, shareable — with a two-column desktop layout and a single scrolling column on mobile.

```text
+---------------------------------------------------------------+
| < Back to portal      Bug Fix · Matched to you · 4:58 left     |
+-----------------------------------------+---------------------+
| THE JOB                                 |  PAYOUT             |
|  Goal / scope                           |   80 cr  ≈ $8.00    |
|  Acceptance criteria (checklist)        |   your take-home    |
|  Suggested steps (numbered)             |   est. ~30 min      |
|  Codebase context                       |   ≈ $16/hr effective|
|  Client's own words (quoted)            |  ------------------ |
|  Tech stack                             |  CLIENT             |
|                                         |   avatar, name,     |
| WHAT YOU'RE AGREEING TO                 |   rating, jobs done |
|  4 documents, expandable, read-tracked  |  ------------------ |
|  Signature + terms hash                 |  [ Accept & sign ]  |
|                                         |  [ Pass ]           |
+-----------------------------------------+---------------------+
```

### Reading the job (left column, step 1)
- Section headings in the pixel brand font, but **all body copy in Inter at 15-16px with generous line height** — the current pixel-font body is the main legibility problem.
- Acceptance criteria rendered as a real checklist (one line per criterion), not a wall paragraph.
- Suggested steps rendered as a numbered list.
- Codebase context and client's raw words in separate, visually quieter cards.
- Missing-brief case stays honest: a clear "No AI brief for this request" note above the raw description.

### Feeling well compensated (sticky right rail)
- Credits shown large, with the dollar equivalent directly under it and an "estimated time" line so the effective rate is visible without math.
- Payout terms in plain language: what is escrowed on accept, when it becomes available, platform fee.
- Client trust block: avatar, name, rating, completed jobs, tech stack overlap with the developer's own skills.
- Both actions (Accept & sign, Pass) live permanently in the rail on desktop and in a fixed bottom bar on mobile, so the developer never scrolls to find them.

### Signing (left column, step 2, same page)
- The four documents stay on the same page below the brief instead of behind a step switch — expandable rows with the existing read-to-end acknowledgement tracking.
- Progress indicator ("2 of 4 reviewed"), signature field, and live terms hash.
- Accept button stays disabled with an explicit reason ("Review all 4 documents to continue") rather than silently greyed out.

### Countdown and safety
- If the request is matched with an expiry, a live countdown sits in the header; on expiry the page switches to a "this job went to another developer" state instead of a dead button.
- If the job is already claimed or gone, the page shows that clearly with a link back to the portal.

## Technical notes

- New route `/dev-portal/job/:requestId` inside the protected dashboard layout, added in `src/App.tsx`.
- New page `src/pages/DevJobView.tsx` plus small presentational pieces under `src/components/dev/`: `JobBriefSections.tsx`, `JobPayoutRail.tsx`, `JobTermsSection.tsx`.
- All brief parsing (`briefValue`, scope/criteria/steps/context) and the accept sequence (`useAcceptHelpRequest` → `useCreateWorkPack` → `useAcceptWorkPack`, terms hashing via `src/lib/trust.ts`, clauses from `src/lib/legal/clauses.ts`) move over from `JobAcceptSheet.tsx` unchanged — no business-logic or schema changes.
- The page fetches its own request by id (with `requester` and `project` joins) so a direct link or refresh works; `IncomingRequestsPanel` in `src/pages/DevPortal.tsx` navigates to the route instead of opening the sheet.
- `JobAcceptSheet.tsx` is deleted once nothing references it.
- Existing `DocumentAcknowledgement` and `SignatureBlock` components are reused as-is.
- Typography fix is scoped: pixel font for headings/labels only, `font-sans` for body text in these views.
