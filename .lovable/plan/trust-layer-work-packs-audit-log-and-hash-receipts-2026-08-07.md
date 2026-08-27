# Trust Layer: Work Packs, Audit Log, and Hash Receipts

Turn the `/trust` marketing page into real functionality: every paid Summon session creates a work pack the parties accept, an append-only audit log written as the work happens, and a hashed verification receipt anyone can check without seeing the code.

## Important finding first

The connected backend currently contains exactly one table: `waitlist`. Every other table the app code reads from (`profiles`, `help_requests`, `job_sessions`, `projects`, `transactions`, and ~30 more) does not exist in this database. That is verified, not assumed.

So the trust layer will be built **self-contained**: it keys off a `session_id` UUID and stores participant IDs directly, with no foreign keys into tables that do not yet exist. It will work standalone today and can be wired to sessions later without a rewrite.

## What gets built

### 1. Work pack (one per session)
Created when a session starts. Holds the scope, budget, acceptance criteria, confidentiality terms, and IP assignment text. Both the client and the developer accept it; acceptance is recorded with who, when, and a snapshot hash of the exact terms text they saw.

### 2. Live audit log (append-only)
Every meaningful engagement event is written as it happens:
summon clicked, NDA accepted, IP assignment attached, scope approved, live handoff started, repo/branch/PR references, session completed, review submitted, dispute opened, payment recorded.

Events are insert-only — no updates, no deletes, enforced at the database level. Each event stores an actor, a type, a JSON payload, and a hash chained to the previous event, so any tampering or removal breaks the chain.

### 3. Hash verification receipt
On session completion, a receipt is generated server-side: a Merkle-style root over the ordered event hashes plus the work-pack terms hash. Only the root, the event types, and timestamps are public — payload contents, code, messages, and payment amounts stay private.

Each receipt gets a short public ID and lives at `/verify/:receiptId`, a public page showing: session existed, terms accepted at time X, N events, completed at time Y, root hash, and a "recompute and check" action that re-derives the root from the stored chain and reports match/mismatch.

### 4. UI
- **Session page** — a Work Pack panel (terms + accept action, gated until both parties accept) and a live "Work record" timeline that appends events in real time.
- **Trust page** — the existing static "Example Work Pack" card becomes a link to a real demo receipt; add a "Verify a receipt" input.
- **Verify page** — new public route, pixel-themed, matching the existing Trust page styling.

## Technical details

New tables (all with GRANTs, RLS, and `updated_at` triggers where applicable):

- `work_packs` — `session_id`, `client_id`, `developer_id`, `scope`, `budget_cents`, `acceptance_criteria`, `nda_text`, `ip_assignment_text`, `terms_hash`, `status`
- `work_pack_acceptances` — `work_pack_id`, `party_id`, `role`, `terms_hash`, `accepted_at`, `ip_address`
- `audit_events` — `session_id`, `work_pack_id`, `seq`, `actor_id`, `event_type`, `payload jsonb`, `prev_hash`, `event_hash`; unique on `(session_id, seq)`
- `verification_receipts` — `session_id`, `work_pack_id`, `public_id`, `root_hash`, `event_count`, `issued_at`

RLS: participants (client or developer on the work pack) can read their own records; only the service role writes audit events and receipts. `verification_receipts` gets a narrow `anon` read policy exposing only the public columns via a view, since verification must work signed-out.

Append-only enforcement: a `BEFORE UPDATE OR DELETE` trigger on `audit_events` that raises an exception.

Edge functions:
- `trust-log-event` — validates the caller's JWT, computes `prev_hash` → `event_hash` (SHA-256 over canonicalized `{seq, session_id, event_type, payload, prev_hash}`), inserts with the service role.
- `trust-issue-receipt` — walks the chain, verifies continuity, computes the root, writes the receipt.
- `trust-verify-receipt` — public (no JWT), takes a `public_id`, recomputes the root, returns match/mismatch plus the redacted event list.

Frontend: `src/hooks/useWorkPack.ts` and `useAuditLog.ts` (realtime subscription on `audit_events`), `src/components/trust/WorkPackPanel.tsx`, `WorkRecordTimeline.tsx`, `src/pages/Verify.tsx`, plus a `/verify/:publicId` route. Existing `src/pages/Trust.tsx` copy stays; only the example card and a verify input change.

## Not in this pass

Repo access scoping / fork-first automation, dispute resolution flow, payment capture, and on-chain anchoring. The receipt root hash is designed so anchoring can be added later without changing the data model.
