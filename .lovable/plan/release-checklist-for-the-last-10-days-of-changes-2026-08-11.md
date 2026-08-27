# Release checklist for the last 10 days of changes

Create one document, `docs/release-checklist-2026-08-11.md`, that your developer can work through top to bottom. Every item gets a URL, steps, and a pass condition.

Base URLs used throughout: preview `https://id-preview--e46118db-0d68-49a6-a00b-842fddd2dadd.lovable.app`, production `https://summon.unstucklabs.app`.

## Sections in the checklist

1. **Landing page** (`/`)
   - Hero reads "Prompt. Code. Summon. Launch."; closing CTA reads "Stuck in AI. Summon a real human."
   - Human breakout particle animation runs and degrades to static with reduced motion.
   - Theme differs across fresh visits; manual theme switch persists.
   - Mobile hamburger nav opens, links route correctly, no border on the button.

2. **Careers** (`/careers`, `/careers/apply/:roleId`)
   - 3D portrait gallery renders full-bleed, no black band behind the nav, no clipped portraits at the top edge.
   - Hero copy sits anchored at the bottom above the fold on desktop and mobile.
   - Role list loads; applying opens the video interview flow, records answers, accepts resume plus LinkedIn and GitHub links, and submits.

3. **Vision, Trust, Verify** (`/vision`, `/trust`, `/verify`, `/verify/:publicId`)
   - Vision ASCII backdrop and scroll reveals render.
   - Trust timeline shows the eight phases on desktop and mobile.
   - A receipt ID entered on `/verify` resolves and reports match or mismatch; an invalid ID fails cleanly.

4. **Partners** (`/partners`, `/partners/:slug`, `/partners/apply`, `/partner`, `/partner/join`)
   - Each program page loads with FAQ; apply form submits.
   - Partner admin: roster loads, suspend, restore, and remove all work, multi-admin access respected.

5. **Builder and preview** (`/builder`, `/preview`, `/s/:slug`)
   - A prompt generates files with streaming progress; clarifying questions appear in chat.
   - Preview renders the built app in-browser; external preview opens.
   - Publish is disabled when nothing changed and enabled after an edit.
   - Model selector switches models and the choice sticks.

6. **Developer flow** (`/dev-apply`, `/dev-portal`, `/dev-portal/job/:requestId`, `/legal-records`, `/academy`)
   - Developer waitlist submits with referral.
   - Job brief opens full screen; accepting generates the Task Order and shows the Master Agreement in legal records.
   - Academy tracks, lessons, quiz, and practice load.

7. **Auth and onboarding** (`/signup`, `/login`, `/waitlist`)
   - Email signup works with no invite code; Google and GitHub sign-in work.
   - Login page offers no signup path; resend confirmation works.
   - Post-login lands on the dashboard with no blank screen; error boundary shows a retry instead of a white page.

8. **Admin** (`/admin`, `/admin/analytics`)
   - Users, projects, marketplace, and analytics views load for the owner account and are blocked for non-admins.

9. **Cross-cutting**
   - Each page has a unique title and description.
   - No console errors on any route.
   - Production build passes.

## Format

Markdown tables per section: `Item | URL | Steps | Pass criteria | Status`, with a blank Status column for pass, fail, or blocked, plus a short sign-off block at the end.
