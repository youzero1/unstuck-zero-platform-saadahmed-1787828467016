# Early-Access Welcome + Gated Signup (Builders and Developers)

## Goal
1. Show a friendly, one-time early-access welcome after login or signup, with a builder version and a developer version.
2. Gate signups: without a valid invite or promo code, the person joins the waitlist instead of getting an account.

## Part 1: Early-access welcome

### New component `src/components/EarlyAccessWelcome.tsx`
A single modal built on the existing Dialog primitives, in SUMMON brand style (Pixelify Sans heading, brand orange accent, mascot). Two copy variants selected by role.

Builder copy:
- Heading: "You're in. Welcome to early access."
- Line: "SUMMON is in beta. We are actively improving it, and response times keep getting faster as more developers join."
- Three short points:
  - Your projects and personal details stay private.
  - By joining early access you agree to share honest feedback.
  - Send feedback anytime from Settings, or the feedback link in the sidebar.
- Sign-off: "Thanks for building with us early. The SUMMON team"
- CTA: "Start building"

Developer copy:
- Heading: "You're in. Welcome to the founding dev group."
- Line: "SUMMON is in beta. Job volume grows as more builders join, and we are actively tuning matching, payouts, and tooling."
- Three short points:
  - Client code and briefs you see stay confidential.
  - By joining early access you agree to share honest feedback.
  - Send feedback anytime from Settings, or the feedback link in the sidebar.
- Sign-off: "Thanks for helping us build this. The SUMMON team"
- CTA: "Go to Dev Portal"

### Trigger
- `src/contexts/AuthContext.tsx` exposes `showWelcome` and `dismissWelcome`, set when `onAuthStateChange` fires `SIGNED_IN` and `localStorage` key `summon_welcome_seen` is absent.
- Rendered once globally inside `AuthProvider` in `src/routes/__root.tsx`.
- Variant chosen from `profile.role` / `dev_application_status`.
- Dismiss writes the localStorage key so it never nags.

## Part 2: Gated signup with waitlist fallback

### Database (migration)
- New table `public.invite_codes`: `code` (unique, uppercase), `kind` ('invite' | 'promo'), `audience` ('builder' | 'developer' | 'any'), `max_uses`, `current_uses`, `expires_at`, `active`, `created_at`.
- GRANTs: `SELECT` to `anon` and `authenticated` is NOT given; validation happens server side only. `GRANT ALL` to `service_role`.
- RLS enabled, no public policies (server functions only).
- Seed a starter code so the team can test.

### Server function `src/lib/inviteCode.functions.ts`
- `validateInviteCode({ code, audience })`: server-side lookup with the privileged client, returns `{ valid, reason }` without exposing the code table.
- `consumeInviteCode({ code })`: called after successful signup, increments `current_uses`. Guarded by `requireSupabaseAuth`.

### Signup flow (`src/pages/Signup.tsx`)
- Add an "Invite or promo code" field at the top with helper text: "SUMMON is invite-only during beta."
- On submit: validate the code first. If invalid or empty, do not create an account. Instead show a friendly card: "SUMMON is invite-only right now. We saved your spot on the waitlist." and add them to the existing `waitlist` table via the existing `waitlistJoin` server function, then link to `/waitlist` for their position and referral link.
- If valid: create the account as today, consume the code, then the early-access welcome appears.
- Social sign-in (Google, GitHub) requires the code too: the code is validated and stored in `sessionStorage` before starting OAuth; on return, if no valid code was present, the user is signed out and routed to the waitlist message.

### Developer signup (`src/pages/DevApply.tsx`)
- Same gating with `audience: 'developer'`; no code means they stay on the developer waitlist, which already exists.

## Technical notes
- Codes are validated only through server functions using the privileged client, so the code list is never readable from the browser.
- Codes are compared uppercase and trimmed.
- No changes to existing waitlist tables or referral logic; we reuse `waitlistJoin`.

## Verification
- Typecheck passes.
- Signing up without a code lands on the waitlist message and creates a waitlist row, with no auth account created.
- Signing up with a valid code creates the account and shows the correct welcome variant once.
- A developer account sees the developer welcome copy.
- Dismissing the welcome prevents it reappearing on later logins.
