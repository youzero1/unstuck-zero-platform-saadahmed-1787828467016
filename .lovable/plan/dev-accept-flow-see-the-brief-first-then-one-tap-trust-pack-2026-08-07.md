# Dev accept flow: see the brief first, then one-tap trust pack

Today a developer taps Accept on a job card and is dropped straight into the session. The AI brief is never shown before accepting, no work pack is created automatically, and the NDA / IP assignment only exist behind a manual "Start the work pack" form on the Trust tab that a developer would rarely find.

## What changes

### 1. Review the brief before accepting
Tapping Accept on an incoming request opens a Job Brief sheet instead of claiming immediately:

- The AI-clarified brief (goal, scope, acceptance criteria, tech stack, files/context) rendered in full, with the raw client prompt underneath.
- Client, credits, job type, and time estimate at the top.
- Buttons: Pass, and Continue to terms.
- If a request has no AI brief stored, show the raw prompt and description with a "No AI brief for this request" note.

Nothing is claimed until the developer moves past this screen, so passing here costs nothing.

### 2. Trust pack generated and accepted in one tap
Step two of the same sheet is the trust pack. On open it generates the work pack terms in real time from the brief — scope, acceptance criteria, budget from credits offered, plus the standard NDA and IP assignment — and shows the terms hash as it is computed.

- Four collapsed rows: Scope, Acceptance criteria, Confidentiality (NDA), IP assignment. Each expands in place to the full generated document text; nothing is hidden behind another screen.
- A single checkbox: "I accept all four documents as shown."
- One primary button: Accept job and sign terms.

That single action claims the request, creates the job session, persists the work pack with its hash, records the developer's acceptance, writes the audit events, and then opens the session.

### 3. Session trust tab reflects the same pack
The Trust panel inside the session shows the pack that was signed at accept time (no empty "start a work pack" form for the developer), with the client's pending or completed acceptance and the running work record.

## Technical notes

- New `src/components/dev/JobAcceptSheet.tsx` — two-step sheet (brief → terms), used by `IncomingRequestsPanel` in `src/pages/DevPortal.tsx`; `JobCard`'s Accept becomes "Review & accept" and only opens the sheet.
- Brief rendering reads `help_requests.brief` (JSON written by the `clarify-brief` function), falling back to `prompt` / `description`.
- Work pack terms are derived client-side and hashed with the existing `termsHash` in `src/lib/trust.ts`, so the displayed hash matches what is stored.
- Accept sequence reuses existing pieces: `useAcceptHelpRequest` (claims + creates the job session), then `useCreateWorkPack` with the derived terms and the developer id, then `useAcceptWorkPack` (which already logs `work_pack_accepted` to the audit chain). Failures after the claim surface a retry rather than leaving the dev without a pack.
- `useCreateWorkPack` currently forces `client_id` to the signed-in user; it needs to take the client id from the request so a developer-initiated pack is attributed correctly.
- `WorkPackPanel` keeps its creation form for clients only; developers see the existing pack or a waiting state.
- No schema changes — `work_packs`, `work_pack_acceptances`, and `audit_events` already cover this.
