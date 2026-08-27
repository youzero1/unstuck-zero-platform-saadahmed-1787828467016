# Developer Academy + Credit Economics

Two connected systems: a full training academy that developers pass through during onboarding, and a rebuilt credit economy where training, tier, and quality directly raise what a developer takes home without raising what the client pays.

## Part 1 — Developer Academy

A new `/academy` area inside the dev portal, built as a curriculum of tracks. Each track holds lessons, a quiz, and (for the higher tracks) a hands-on practice job.

### Tracks

1. **Platform Foundations** — how Summon works, the session model, response-time expectations, communication standards, what "done" means, refunds and revisions.
2. **The Trust Layer** — work packs, NDA and IP assignment, the hash-chained audit log, verification receipts, and why signing matters legally.
3. **Session Craft** — reading a brief, scoping, asking the right clarifying question, handing off clean work, writing a completion summary clients trust.
4. **SSS v1 Deep Dive** — the largest track. One lesson per security domain (Auth, Authorization, Secrets, Data, Server, Money, Abuse, Integration, Client, Deploy), each walking the actual controls from the published standard, with a worked example of a real failure and how to write the finding.
5. **Evidence & Certificates** — how to record a control result, what counts as evidence, how to write impact/reproduction/recommendation, and how the certificate is issued.
6. **Job Type Playbooks** — one short module per job type: Bug Fix, Feature Build, Architecture, App Store Deploy, Security Review.

### Lesson experience

- Lesson content is authored as structured data (headings, prose, code samples, callouts, checklists) rather than free HTML, so it renders in the existing pixel/Inter type system and stays consistent.
- Reading progress is tracked per lesson; a track completes when all lessons are read and the quiz is passed.
- Quizzes: 5–10 multiple-choice questions per track, 80% to pass, unlimited retakes with a shuffled question order.
- SSS track additionally requires a **practice review**: the developer runs a scored dry-run review against a fixture app, recording control results and raising at least one finding. It is graded against a known answer key.

### Soft gating (per your choice)

Training never blocks a developer from opening or accepting a job. Instead:

- Job cards and the job view show a **readiness banner** when the required track for that job type is not complete ("You have not completed the SSS v1 track — complete it to rank higher in matching and unlock the trained payout multiplier").
- Matching ranks trained developers above untrained ones for that job type.
- Untrained developers do not receive the training multiplier on payout (see Part 2), which is the real incentive.
- Certificates issued by a developer who has not passed the SSS track are marked internally so admin review can catch them.

### Onboarding integration

New approved developers land on an academy onboarding path: Foundations and Trust Layer are presented as the first two steps before the portal fully opens, with a visible progress ring and an estimated time per track. Everything else is self-serve.

## Part 2 — Credit Economics

### Principles

Client price stays flat and platform-set. All developer upside comes out of the platform's margin, earned by things that lower the platform's cost to serve: training, speed, quality, and low revision/dispute rates. That keeps the app affordable (your slider answer sat toward affordability) while letting a strong developer clear meaningfully more than the base rate.

### The take-home formula

```text
client_price          = flat, by job type (unchanged: 50 / 150 / 300 / 500 / 400)
base_dev_share        = by tier   (Verified .75, Expert .80, Elite .85)
quality_multiplier    = 1.00 + bonuses, capped at 1.12
dev_earnings          = round(client_price x base_dev_share x quality_multiplier)
platform_fee          = client_price - dev_earnings
platform_floor        = 8% of client_price   (hard floor, multiplier is clamped to respect it)
```

Bonus components (additive, each shown to the developer as a line item):

| Bonus | Value | Why it is affordable |
| --- | --- | --- |
| Training complete for this job type | +4% | Trained devs need less support and fewer revisions |
| Rolling 30-day rating >= 4.8 | +3% | Fewer disputes and refunds |
| First response under 5 minutes | +2% | Raises session conversion for the platform |
| Zero revisions on the session | +2% | Direct cost saving |
| SSS-certified (security jobs only) | +3% | Replaces manual QA of the certificate |

Result: a Verified but untrained developer takes 75% of a 150cr feature build (112cr / $11.25). An Elite, trained, fast, high-rated developer takes 85% x 1.11 = ~94% (141cr / $14.10) on the same job the client paid the same $15 for.

### Streaks and volume

- **Session streak**: a developer completing 5 clean sessions in a rolling 7 days earns a flat +25cr platform bonus, paid from the platform side, not the client's price.
- **Rescue window**: jobs sitting unclaimed past the match window carry a +15% platform-funded surge for whoever picks them up, which fixes liquidity gaps without charging the client extra.

### Escrow, holds, and payout

- Credits are held at session start, released to `available` on client approval or auto-approval.
- A short clearing hold (72h) before `available`, with the hold shortened to 24h for Elite tier — a tangible, zero-cost perk.
- Refunded sessions reverse the earning and are visibly logged, so the ledger always reconciles.

### Transparency surfaces

- The job payout rail on `/dev-portal/job/:id` gains a **payout breakdown**: base share, each active bonus, each inactive bonus (with what unlocks it), take-home in credits and USD, and effective hourly rate.
- A new **Earnings** view in the dev portal shows the rolling multiplier, which bonuses are active, and the exact next action that raises it.
- Client-side copy stays simple: one flat price, no surge visible, no per-developer pricing.

## Technical notes

**Database**
- `academy_tracks`, `academy_lessons`, `academy_quiz_questions` — authored content, seeded via migration.
- `academy_progress` (user, lesson, read_at), `academy_attempts` (user, track, score, passed_at) — per-developer state.
- `academy_practice_reviews` — dry-run review submissions and grades.
- `profiles` gains `academy_tracks_completed text[]` for fast gating checks.
- `dev_earnings` gains `multiplier numeric`, `bonus_breakdown jsonb`, `base_share numeric` so every payout is auditable.
- All new tables get GRANTs plus RLS: developers read published content, read and write only their own progress.

**Code**
- `src/lib/economics.ts` — single source of truth for share, bonuses, clamping to the platform floor, and the breakdown object. Replaces the ad-hoc `calcFees` in `src/lib/pricing.ts`, which becomes a thin wrapper.
- `src/lib/academy/curriculum.ts` — track and lesson definitions, with the SSS track generated from `src/lib/security/standard.ts` so the training can never drift from the published controls.
- `src/hooks/useAcademy.ts` — progress, quiz submission, gating helpers.
- `src/pages/academy/*` — index, track view, lesson view, quiz runner, practice review.
- Updates to `src/components/dev/JobPayoutRail.tsx` (breakdown), `src/pages/DevPortal.tsx` (academy entry + readiness), `src/pages/DevJobView.tsx` (readiness banner), `supabase/functions/match-developer` (ranking by training).

**Content volume**
The academy ships with real written lesson content for all six tracks, not placeholders — roughly 30 lessons. The SSS track is generated per domain from the existing standard definitions so it stays exhaustive and accurate.

## Suggested build order

1. Economics library, `dev_earnings` columns, payout breakdown in the job rail.
2. Academy schema, curriculum data, lesson and track UI.
3. Quizzes and progress tracking.
4. Soft gating, matching rank, training multiplier wired into payouts.
5. SSS practice review and the dev Earnings view.
