# Master Agreement per User, Task Order per Summon

Yes, this is the right structure and it is how real agencies and staffing platforms do it. Sign the heavy legal terms once per person, then make each summon a short task order that inherits them.

## The two layers

```text
Layer 1  MASTER AGREEMENT            signed once, at onboarding
         NDA, IP assignment, warranties, liability,
         contractor status, governing law
         Versioned. Re-accept only when the version changes.

Layer 2  TASK ORDER (one per summon)  accepted in one tap
         Scope, acceptance criteria, fee, deadline
         "Incorporates Master Agreement vX by reference"
         Hash-chained into the audit log as today
```

The developer accepts the master once. Every later summon shows a short task order card: what the job is, what it pays, what "done" means, plus a single line stating the master terms apply. One tap, no wall of legal text.

## What changes for each side

Developer, first time
- During onboarding, before the first job can be accepted, they read and accept the SUMMON Developer Master Agreement (NDA, IP, warranties, liability, contractor status).
- Signature captures name, timestamp, clause versions, user agent, and a terms hash.

Developer, every job after that
- Accept sheet shows the brief, then a compact task order: scope, acceptance criteria, payout, and a "Covered by your Master Agreement v1, signed on <date>" line with a link to read it.
- One tap accepts the task order. No NDA re-read.

Client
- Same idea. Accept the client-side master terms once at signup, then each summon is a task order confirming scope and price.

## When re-acceptance is required

- The master agreement version changes: on the next job, a short "terms updated" step appears, showing what changed, and requires one acceptance.
- The client requests custom terms for a specific job (for example a stricter NDA or a named-entity agreement): that job carries a task-order-level override that must be accepted separately for that job only.

## Legal soundness

- The task order names the master agreement and its version, so the master terms are legally incorporated into each job.
- Every task order stores its own hash and both parties' acceptance records, so a single job can still be proved on its own.
- The certificate and verification pages keep working: a work record now proves master version, task order terms, and both signatures.

## Technical section

Database
- New `master_agreements` table: `id`, `audience` (developer, client), `version`, `clause_versions`, `body_hash`, `effective_at`, `active`.
- New `master_agreement_acceptances` table: `user_id`, `master_agreement_id`, `version`, `terms_hash`, `signer_name`, `accepted_at`, `user_agent`, `acknowledgements`. Unique on (`user_id`, `master_agreement_id`).
- Grants and RLS: users select and insert their own acceptances, service role full access, no anon access.
- `work_packs` gains `master_agreement_id` and `master_version`, and `nda_text` / `ip_assignment_text` become optional overrides used only for custom-terms jobs.

Code
- `src/lib/legal/clauses.ts`: split clauses into master-level (NDA, IP, warranties, liability, contractor) and task-level (scope, acceptance criteria, fee, timeline).
- `src/lib/legal/renderAgreement.ts`: render two documents, a full master agreement and a short task order that references the master by version and hash.
- New `src/lib/masterAgreement.functions.ts`: `getActiveMasterAgreement`, `acceptMasterAgreement`, `getMyMasterAcceptance`, all behind `requireSupabaseAuth`.
- New `src/hooks/useMasterAgreement.ts` for read and accept.
- New gate component shown in developer onboarding and before the first job accept, if no current acceptance exists.
- `src/components/dev/JobAcceptSheet.tsx` and `src/pages/DevJobView.tsx`: replace the full NDA and IP step with the task order summary plus the master reference line.
- `src/hooks/useWorkPack.ts`: create work packs linked to the active master version; keep the existing hash and audit event logging.
- Existing signed work packs stay valid and keep rendering their embedded terms, so nothing already agreed changes.

Backfill
- Seed Master Agreement v1 from the current clause library, so hashes match the text people already accepted.
- Developers who already accepted a full work pack are recorded as having accepted v1, with a note that the acceptance came from a prior job.

## Verification

- A new developer cannot accept a job until the master agreement is signed.
- A returning developer accepts a job in one tap with no NDA text shown.
- The work record and certificate pages show master version plus task order details.
- Bumping the master version triggers exactly one re-acceptance step on the next job.
