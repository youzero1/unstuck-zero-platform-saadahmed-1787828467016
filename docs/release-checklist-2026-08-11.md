# SUMMON Release Checklist — 2026-08-11

Covers every change from the last 10 days. Work top to bottom. Mark each row Pass, Fail, or Blocked.

Base URLs:
- Preview: `https://id-preview--e46118db-0d68-49a6-a00b-842fddd2dadd.lovable.app`
- Production: `https://summon.unstucklabs.app`

Test on desktop (1440 wide) and mobile (390 wide) unless a row says otherwise.

---

## 1. Landing page

| Item | URL | Steps | Pass criteria | Status |
| --- | --- | --- | --- | --- |
| Hero headline | `/` | Load the page | H1 reads "Prompt. Code. Summon. Launch." with the accent glow on "Summon." | |
| Hero subheading | `/` | Read under the H1 | Says AI builds it, a vetted human fixes it, you ship it | |
| Closing CTA | `/` | Scroll to the last section before the footer | Reads "Stuck in AI. Summon a real human." with both CTA buttons working | |
| Human breakout animation | `/` | Scroll to the "Human layer" section, move the cursor across it | Particles react to the cursor and form the word HUMAN, no frame drops | |
| Reduced motion | `/` | Enable OS reduced motion, reload | Animation renders static and all copy stays readable | |
| Theme randomization | `/` | Open in 3 fresh private windows | Active theme differs between visits | |
| Theme persistence | `/` | Switch theme manually, navigate to another page and back | Chosen theme persists | |
| Mobile nav | `/` | Mobile width, tap the hamburger | Menu opens over transparent header, no border on the button, every link routes correctly | |
| Developer CTA | `/` | Find the developer CTA | Reads "I'm a Dev — Request Early Access" and routes to `/dev-apply` | |
| Launching soon | `/` | Look above the fold | Early access / launching soon messaging is visible without scrolling | |

## 2. Careers

| Item | URL | Steps | Pass criteria | Status |
| --- | --- | --- | --- | --- |
| Gallery render | `/careers` | Load on desktop | 3D circular pixel portraits fill the viewport, no black band behind the nav, nothing clipped at the top edge | |
| Fade band | `/careers` | Scroll slowly | No hard horizontal line across the portraits, fade is smooth | |
| Hero anchoring | `/careers` | Desktop and mobile | Hero copy sits at the bottom of the first screen, fully above the fold | |
| Portrait interaction | `/careers` | Click a portrait | Name and job title appear | |
| Mobile gallery | `/careers` | Mobile width | Page scrolls normally, gallery does not trap touch | |
| Divisions copy | `/careers` | Scroll to the divisions block | Unstuck Labs, Unstuck Startup Studio, Unstuck Hyper Accelerator all present | |
| Culture copy | `/careers` | Scroll to culture | "Work hard, play hard" heading present, hybrid office days say 4, no paid-exercise claim | |
| Openings list | `/careers` | Scroll to roles | All roles list with Arlington, VA or Remote, each links to its apply page | |
| Video interview | `/careers/apply/<roleId>` | Start the application, grant camera access, record an answer | Recording starts, stops, and plays back | |
| Application submit | `/careers/apply/<roleId>` | Add resume, LinkedIn, GitHub, submit | Success state shows, submission stored | |
| Permission denied | `/careers/apply/<roleId>` | Deny camera access | Clear message, no crash, form still submittable where allowed | |

## 3. Vision, Trust, Verify

| Item | URL | Steps | Pass criteria | Status |
| --- | --- | --- | --- | --- |
| Vision backdrop | `/vision` | Load and scroll | ASCII face backdrop bleeds and fades, scroll reveals fire once each | |
| Vision copy | `/vision` | Read the page | Headline reflects human infrastructure framing, no removed manifesto card | |
| Trust timeline | `/trust` | Scroll the timeline | All 8 phases visible with icon, number, title; connector line fills on scroll | |
| Trust mobile | `/trust` | Mobile width | Timeline collapses to single column and stays readable | |
| Verify valid receipt | `/verify` | Paste a known receipt public ID, submit | Routes to `/verify/<publicId>` and reports a hash match with event count and timestamps | |
| Verify invalid receipt | `/verify/does-not-exist` | Load directly | Clean not-found state, no crash | |
| Receipt privacy | `/verify/<publicId>` | Inspect the page and network response | Only event types, timestamps, and hashes exposed; no payloads, code, or amounts | |

## 4. Partners

| Item | URL | Steps | Pass criteria | Status |
| --- | --- | --- | --- | --- |
| Partners index | `/partners` | Load | All program cards render and link to their detail pages | |
| Program detail | `/partners/<slug>` | Open each of universities, government, accelerators, agencies | Each explains the model plainly and includes an FAQ | |
| Partner apply | `/partners/apply` | Submit the form | Success state shows, lead recorded | |
| Partner join | `/partner/join` | Join with a partner code | Membership created, redirected into the partner area | |
| Partner admin roster | `/partner` | Sign in as a partner admin | Roster loads with member list | |
| Roster actions | `/partner` | Suspend, restore, and remove a test member | Each action updates state and persists after reload | |
| Multi-admin | `/partner` | Sign in as a second partner admin | Same org data visible, actions permitted | |
| Non-admin block | `/partner` | Sign in as a regular member | Admin controls hidden or access blocked | |

## 5. Builder and preview

| Item | URL | Steps | Pass criteria | Status |
| --- | --- | --- | --- | --- |
| Prompt to build | `/builder` | Enter a prompt, run a build | Files stream in with phase-aware progress, no "not configured" error | |
| Clarifying questions | `/builder` | Use a vague prompt | Questions appear in the chat window, answers feed the build | |
| In-browser preview | `/builder` | Wait for build completion | App renders in the preview pane, no blank frame, no `t.replace is not a function` | |
| External preview | `/builder` | Open external preview | New tab renders the same output | |
| Streamed route | `/s/<slug>` | Open a published slug directly | Page serves the built app | |
| Publish gating | `/builder` | Publish, then try publishing again with no change | Second publish disabled; enabling again requires an edit | |
| Publish after edit | `/builder` | Make an edit, publish | Publish re-enables and completes | |
| Model selector | `/builder` | Switch models and reload | Selection persists and the chosen model is used | |
| Draft recovery | `/builder` | Reload mid-session | Autosaved work restored, no lost files | |
| Project list | `/dashboard` | After building | New project appears in the list | |

## 6. Developer flow

| Item | URL | Steps | Pass criteria | Status |
| --- | --- | --- | --- | --- |
| Dev waitlist | `/dev-apply` | Submit an application | Framed as requesting early access, referral link generated on success | |
| Dev portal | `/dev-portal` | Sign in as a developer | Open jobs listed | |
| Full-screen job brief | `/dev-portal/job/<requestId>` | Open a job | Full page, not a modal, showing the brief and trust pack | |
| Accept job | `/dev-portal/job/<requestId>` | Accept | Task Order generated in real time and acceptance recorded | |
| Legal records | `/legal-records` | Open after accepting | Master Agreement plus the new Task Order both listed with terms hashes | |
| Academy | `/academy` | Open a track, a lesson, the quiz, and practice | All load and scroll; progress saves | |
| Reader mode | `/academy/<trackId>/<lessonId>` | Change reader settings, reload | Settings persist | |
| Earnings and credits | `/billing` | Load | Credit balance and transactions display correct values | |

## 7. Auth and onboarding

| Item | URL | Steps | Pass criteria | Status |
| --- | --- | --- | --- | --- |
| Email signup | `/signup` | Create an account with no invite code | Account created, no invite gate | |
| Google sign-in | `/login` | Sign in with Google | Session created and redirected into the app | |
| GitHub sign-in | `/login` | Sign in with GitHub | Session created and redirected into the app | |
| No signup on login | `/login` | Inspect the page | No account creation path from the login page | |
| Resend confirmation | `/login` | Use the resend button on an unconfirmed account | Confirmation email resent, clear confirmation message | |
| Post-login landing | `/login` | Sign in | Lands on the dashboard with content, never a blank page | |
| Error boundary | any dashboard route | Force a chunk failure (throttle then navigate) | Retry UI shows instead of a white screen; retry recovers | |
| Waitlist page | `/waitlist` | Submit | Success state, no overlapping heart icon in the footer | |

## 8. Admin

| Item | URL | Steps | Pass criteria | Status |
| --- | --- | --- | --- | --- |
| Overview | `/admin` | Sign in as owner | Counts for users, projects, waitlist, and applications load | |
| Users | `/admin` | Open the users view | List loads, role changes apply | |
| Projects | `/admin` | Open the projects view | Project list loads | |
| Marketplace | `/admin` | Open the marketplace view | Developer and job data loads | |
| Analytics | `/admin/analytics` | Load | Charts render with real data | |
| Access control | `/admin` | Sign in as a non-admin | Access blocked, no data leaks | |

## 9. Cross-cutting

| Item | URL | Steps | Pass criteria | Status |
| --- | --- | --- | --- | --- |
| Page metadata | every public route | View source or the tab title | Unique title under 60 chars and description under 160 chars per page, no placeholder names | |
| Single H1 | every public route | Inspect headings | Exactly one H1 per page | |
| Console clean | every route | Open devtools and navigate the full route list | No errors, no unhandled promise rejections | |
| Network clean | every route | Watch the network tab | No 4xx or 5xx on first load | |
| Mobile layout | every public route | 390 wide | No horizontal scroll, no clipped text | |
| Themes | `/` and `/trust` | Cycle all 5 themes | Headings stay Pixelify Sans, contrast holds in every theme | |
| Production build | local | Run the production build | Completes with no errors | |
| Published site | production URL | Load after publishing | Matches preview behaviour | |

---

## Sign-off

| Field | Value |
| --- | --- |
| Tested by | |
| Environment (preview / production) | |
| Build or commit | |
| Date | |
| Blocking issues | |
| Approved to ship | Yes / No |
