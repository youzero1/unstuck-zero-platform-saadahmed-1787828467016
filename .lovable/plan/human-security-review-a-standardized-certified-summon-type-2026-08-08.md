# Human Security Review: a standardized, certified Summon type

## My thoughts first

Where vibe-coded apps actually break — the stuck points that need a human, ranked by how often they show up and how badly AI handles them alone:

1. Auth and access control — RLS policies missing or too permissive, roles stored on the profile row, admin checks done client-side. This is the single biggest category.
2. Secrets and keys — service keys or provider keys in frontend code, keys committed to the repo, keys passed through the browser to third-party APIs.
3. Data exposure through the API — public tables that were never meant to be public, joins that leak other users' emails, storage buckets left open.
4. Server-side validation gaps — edge functions that trust the client body, no auth check inside the function, no input schema.
5. Payments and credits — client-side price or balance math, webhooks without signature verification, no idempotency, double-spend on retries.
6. Deploy and env drift — dev secrets in prod, CORS wide open, debug endpoints still live.
7. Business-logic abuse — no rate limits, unbounded loops on paid AI calls, file uploads without type or size limits.
8. Third-party integrations — OAuth redirect misconfiguration, over-scoped tokens, webhook endpoints anyone can call.

Automated tools cover 1–4 partly and stop at "this pattern looks risky." They cannot judge intent: whether *this* table is supposed to be public, whether *this* credit deduction is exploitable, what an attacker actually gets by chaining two medium findings. That judgment is the product.

So the differentiator is not "we also scan." It's: a named, vetted human runs the same published checklist every time, attempts exploitation against your real app, writes findings with a reproduction and a fix, and signs the result into your existing hash-chained work record. The certificate is only credible because the process behind it is fixed and public — that's what makes it a standard rather than one developer's opinion.

## What gets built

### 1. New Summon type: Security Review

A dedicated request type alongside bug / feature / architecture / appstore, with its own intake (what the app does, who the users are, what data is sensitive, what's already live) and its own price tier. Routed only to developers with the security credential.

### 2. The SUMMON Security Standard (SSS v1) — a versioned platform checklist

Published on the Trust page, versioned like the legal clauses already are. Every reviewer works the same control list, grouped into domains:

- Authentication and session handling
- Authorization, roles, and row-level security
- Secrets, keys, and environment handling
- Data exposure and storage access
- Server-side input validation and edge functions
- Payments, credits, and financial logic
- Abuse, rate limiting, and resource exhaustion
- Third-party integrations and OAuth
- Client-side and dependency hygiene
- Deploy and configuration posture

Each control has an ID (e.g. `AUTHZ-03`), what it means in plain language, how to test it, and a result: pass / fail / not applicable / needs owner input. Nothing can be skipped silently — "not applicable" requires a one-line reason. Coverage percentage is computed from this, so the certificate can honestly say what was and was not examined.

### 3. Reviewer workspace

A guided run-through of the checklist for the developer: domain by domain, mark each control, attach evidence, and raise findings. A finding has severity (critical / high / medium / low / informational), the control it came from, what an attacker can do, reproduction steps, and a recommended fix. Findings and fixes stay private to the client — the certificate never reveals them.

### 4. Review certificate

Issued on completion, with a public page at a short URL:

- App or project name, review date, standard version (SSS v1)
- Reviewer's display name, tier, and credential — a real person, named
- Coverage: controls examined, domains covered, what was out of scope
- Finding counts by severity, and how many are resolved — no details
- Overall posture at time of review, with an explicit "point in time" statement
- Root hash tying it to the existing audit chain, verifiable at `/verify/:publicId`
- Status badge: current, expiring, expired, or superseded

An embeddable badge for the client's own site links back to the certificate.

### 5. Periodic re-review

Certificates carry a validity window (default 90 days, chosen at request time). As it approaches, the client is notified; a re-review creates a new certificate version that references the previous one, so the public page shows a history: reviewed, re-reviewed, findings closed over time. That trail is worth more than any single scan.

## Why this beats an AI security tool

The certificate states things a scanner cannot: a named human attempted these attacks against your running app, judged your intended access model, and stands behind the result under the same NDA and IP terms as every other Summon session. Standardized checklist means comparable results between reviewers; the hash chain means the certificate can't be backdated or edited; the re-review history means it shows a trajectory, not a snapshot.

## Technical details

Data model additions:
- `security_reviews` — `session_id`, `work_pack_id`, `project_id`, `client_id`, `reviewer_id`, `standard_version`, `scope jsonb`, `status`, `started_at`, `completed_at`, `valid_until`, `supersedes_review_id`
- `security_review_controls` — `review_id`, `control_id`, `result`, `note`, `evidence jsonb`
- `security_findings` — `review_id`, `control_id`, `severity`, `title`, `impact`, `reproduction`, `recommendation`, `status`, `resolved_at`
- `security_certificates` — `review_id`, `public_id`, `root_hash`, `coverage_pct`, `counts jsonb`, `issued_at`, `valid_until`, `revoked_at`

All with GRANTs and RLS: client and reviewer read their own review, findings never readable by anyone else, certificates readable by `anon` through a narrow public projection (no finding text).

Checklist definition lives in code as a versioned module (`src/lib/security/standard.ts`), mirroring how `src/lib/legal/clauses.ts` handles clause versions, so a certificate always names the exact standard version it was run against.

Certificate issuance goes through an edge function that walks the review, computes coverage, chains the certificate hash onto the existing `audit_events` chain for the session, and writes a `verification_receipts` row — reusing the trust layer already built rather than adding a parallel one.

New audit event types: `security_review_started`, `control_completed`, `finding_raised`, `finding_resolved`, `certificate_issued`, `certificate_superseded`.

UI: a Security Review option in the summon flow with its own intake, a reviewer checklist workspace under the job view, a client-facing findings report, and a public `/certificate/:publicId` page styled to match the existing Trust and Verify pages.

Reviewer credential: a `security_reviewer` flag gated on passing a security-specific challenge, so the standard isn't diluted.

## Open decisions

Pricing for a security review, the default validity window, and whether re-review is a discounted subscription or a fresh request — flag these before build.

## Not in this pass

Automated scanning to pre-fill the checklist, continuous monitoring between reviews, and any regulatory-compliance claims (SOC 2, ISO) — the certificate stays a human-review attestation, nothing more.
