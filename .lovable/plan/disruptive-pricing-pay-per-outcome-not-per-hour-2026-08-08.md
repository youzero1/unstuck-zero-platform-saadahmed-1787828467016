# Disruptive pricing: pay per outcome, not per hour

Scrapping the agency-style ladder. The previous draft priced like a dev shop ($149 bug fix, $899 architecture) — that is exactly the model SUMMON exists to undercut.

The disruptive move is not "cheap humans." It is **the smallest unit of human responsibility anyone has ever sold**, priced in seconds-to-summon, with the price and the payout visible before anyone commits. Agencies cannot sell $9 of a human. We can, because the AI already did the drafting and the packet already scopes the work.

The one rule your team is right about: **responsibility has a minimum price.** So the cheap rung is not a cheap fix — it is a human *verdict*, where the dev owns an opinion, not an outcome.

## The ladder

10cr = $1. Dev take-home at Verified base share (75%); Expert/Elite earn more.

| Rung | What the human owns | Client pays | Dev earns | Time |
|---|---|---|---|---|
| Human Verify | A verdict. Reads your build, says ship / don't ship, one-page note. No code changes. | $9 (90cr) | $6.30 | 5-10 min |
| Tiny Fix | One obvious thing, one file. | $39 (390cr) | $27 | 10-20 min |
| Bug Fix | One bounded issue, fixed and verified. | $99 (990cr) | $70 | 15-45 min |
| Feature Finish | A feature taken from AI draft to working. | $299 (2,990cr) | $210 | 1-3 hr |
| Guided Sprint | An outcome, across files, with the client. | $749 (7,490cr) | $525 | half day |
| App Store Deploy | Your app, live in the store. | $399 (3,990cr) | $280 | 1-2 hr |
| Security Review (SSS v1) | A signed certificate. | $499 (4,990cr) | $350 | 2-4 hr |

Three sentences the whole model reduces to, shown to clients verbatim:

```text
$9      a human looked at it
$99     a human fixed a bounded thing
$299+   a human owns an outcome
```

Effective dev rate lands $40-$90/hr on every rung including Verify, because Verify is genuinely a 6-minute job with no repo risk. Nothing pays a dev $3.80 for owning a fix again.

## What makes it disruptive rather than just cheap

- **Flat, pre-declared price.** No estimates, no hourly, no scoping call. The price is on the button before you press it.
- **The $9 rung is the wedge.** It converts "should I even hire someone" into an impulse. Most Verify jobs surface a real problem, and the note ends with a one-tap upgrade into Tiny Fix or Bug Fix with the credit already applied.
- **Scope lock is the product.** One issue, one file/flow, no new feature requests. New request = new summon at its own flat price. That is why we can quote flat and why devs will take it.
- **Acceptance criteria or it's free.** Criteria are written into the packet up front; if they don't pass, the client isn't charged.
- **Auto-approve at 24h.** Devs get paid on a clock, not on a client's mood.

## Job types change

Two new rungs are added — `verify` and `tiny_fix` — plus a renamed `sprint` replacing `architecture` (architecture as a label sold time; "Guided Sprint" sells an outcome). Existing rows keep their current `request_type` values and render under a legacy label.

## Dev-side promise card

The payout rail on the full-screen job view becomes the effective promise, because at flat pricing the fear is scope, not the number:

- Payout for this job, and the floor for its rung
- Expected time range
- Scope lock: 1 issue, 1 file/flow, no new feature requests
- Auto-approve: 24h if acceptance criteria pass
- Bonus: +10% for zero revisions (raised from +2%)

## Client-side

Summon modal shows the seven rungs as a price ladder, cheapest first, each with its one-line "what the human owns." The Verify card is visually the hero — it is the entry drug for the whole marketplace.

## Technical notes

- `src/lib/pricing.ts` — new `JobType` union (`verify`, `tiny_fix`, `bug`, `feature`, `sprint`, `appstore`, `security`), new `JOB_PRICES`, `JOB_OWNS` one-liners, `JOB_TIME_RANGE`, `JOB_MIN_PAYOUT_USD`. Legacy `architecture` maps to `sprint` for display.
- `src/lib/economics.ts` — `no_revisions` bonus to 0.10; payout-floor top-up surfaced as its own auditable line; 8% platform floor unchanged.
- `src/components/SummonModal.tsx` — ladder UI, `REQUEST_TO_JOB` extended, Verify path skips the heavy clarify step (it is a read, not a build).
- `src/components/dev/JobPayoutRail.tsx` — promise block.
- `src/pages/DevJobView.tsx` — `TYPE_META` entries for the new rungs.
- No schema change; `request_type` is free text and `credits_offered` already stores any amount.
