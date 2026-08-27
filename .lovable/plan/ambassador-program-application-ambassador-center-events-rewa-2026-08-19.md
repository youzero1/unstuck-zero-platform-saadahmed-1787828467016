# Ambassador Program: Application, Ambassador Center, Events, Rewards

Turn the current `/ambassadors` marketing page into a full program: apply with a video, get reviewed, then unlock a private Ambassador Center for running events, growing a member list, and earning recognition.

## The journey

```text
Public page  ->  Apply + 60s video  ->  Review queue (admin)
   -> Invite to interview  ->  Approved  ->  Ambassador Center unlocked
   -> Create event -> RSVP page on our site -> Host -> Upload recap
   -> Points, tier up, perks, leaderboard, certificate
```

## 1. Application

- New page `/ambassadors/apply`, reusing the DevApply pattern and `VideoIntroRecorder` (60s, mandatory — it is the main defense against fake/AI applicants).
- Fields: name, email, city/campus/industry, role track (City, Campus, Industry, Educator), community links, size of the community they can reach, what they would host first, availability, why SUMMON.
- Statuses: `submitted -> reviewing -> interview_invited -> approved / rejected / waitlisted`.
- On approval an email invite is sent and the applicant's account gets the ambassador role.

## 2. Admin review

Add an Ambassadors tab to the admin panel: queue with video playback, notes, status changes, an "Invite to interview" action (scheduling link + message), and approve/reject.

## 3. Ambassador Center (private, `/ambassador`)

Sidebar area visible only to approved ambassadors:

- **Home** — status, tier, points, next milestone, upcoming events, tasks.
- **Resources** — downloadable kit: slide decks (intro to SUMMON, workshop deck, demo script), one-pagers, printable posters, logo pack, social templates, email templates, run-of-show checklists, budget/reimbursement guide, code of conduct.
- **Event Ideas** — a playbook library (build night, campus workshop, hackathon, office hours, demo day, AMA) each with format, timing, materials needed, and a "Use this playbook" button that pre-fills a new event.
- **Events** — create/manage events.
- **Members** — their email list, with a custom signup link.
- **Recaps** — post-event uploads.
- **Rewards** — points ledger, tier, perks, leaderboard.

## 4. Events and RSVP

- Ambassador creates an event: title, description, cover image, date/time + timezone, venue or online link, capacity, playbook used, optional external mirror links (Luma / Meetup / WhatsApp).
- Registration always happens on our site: public page `/e/{event-slug}` with the SUMMON pixel theme, RSVP form (name, email, optional interest), capacity and waitlist handling, confirmation email, calendar file, and a check-in list for the host.
- Mirror links are allowed but the CTA on those platforms should point at our RSVP page so attendance is tracked and members are captured.
- Each ambassador also gets a permanent `/a/{handle}` page: their bio, city, upcoming events, and a general "join my list" signup — this is the custom signup link that builds their member list.

## 5. Members list

- Everyone who RSVPs or joins via `/a/{handle}` lands in that ambassador's member list, with consent tracking and unsubscribe.
- Ambassador can view, segment (attended / no-show / never attended), export CSV, and send an announcement to their list via a templated email (rate-limited, sent from our system so it stays compliant and measurable).

## 6. Event recap

After an event ends the event flips to "Needs recap" and unlocks an upload form: photos, attendance count, social posts (links), projects/websites built by attendees, quotes, and a short "what worked" note. Recaps feed a public community gallery and are what convert points into rewards.

## 7. Recognition and rewards

**Points** are earned for real outcomes, not activity theater:

| Action | Points |
| --- | --- |
| Event hosted with recap approved | 100 |
| Each verified attendee | 5 |
| New member joins your list | 2 |
| Attendee signs up for SUMMON | 25 |
| Attendee ships a project | 50 |
| Content published (tutorial, write-up, video) | 40 |
| Referred ambassador approved | 150 |

**Tiers** (auto-calculated, each unlocks the one below plus everything before):

1. **Scout** — on approval: kit access, monthly build credits, digital badge, ambassador group.
2. **Host** — 250 pts: event budget reimbursement, swag box, name on the public ambassador wall.
3. **Lead** — 1,000 pts: larger credit grant, travel stipend for one regional event, co-marketing on our channels, early feature access.
4. **Luminary** — 3,000 pts: annual summit invite (travel covered), revenue share or paid stipend on referred business, advisory seat with the product team, custom merch drop.

**Recognition surfaces**

- Public ambassador wall with photo, city, events hosted, and community size.
- Monthly "Ambassador of the Month" featured on the site and social.
- Verifiable certificate per milestone, reusing the existing certificate/verify system.
- Streaks (consecutive months with an event) and city leaderboards to drive consistency.
- Shout-outs pushed to their `/a/{handle}` page so it doubles as a portfolio.

**Incentives that actually move people:** money for the event (not for them), credits they can give away to attendees, visibility on our channels, direct access to the team, and a real path to paid work or a revenue share at the top tier.

## Technical notes

- New tables: `ambassador_applications`, `ambassadors` (profile, handle, tier, points, status), `ambassador_events`, `event_rsvps`, `ambassador_members`, `event_recaps`, `ambassador_points_ledger`, `ambassador_resources`, `event_playbooks`. Each gets grants + RLS: ambassadors see only their own rows, admins see all, `anon` gets SELECT only on published events and public ambassador profiles.
- Video intros and recap photos go to private storage buckets with signed-URL access; recap photos flagged public get copied to a public bucket.
- Points are awarded by a server-side function on recap approval, never client-side.
- Public routes: `/ambassadors`, `/ambassadors/apply`, `/ambassadors/wall`, `/a/$handle`, `/e/$slug`. Private: `/ambassador/*` behind an ambassador role gate.
- Emails (confirmation, approval, event reminders, list announcements) run through the existing email setup.

## Suggested build order

1. Application + video + admin review + approval
2. Ambassador Center shell, resources, playbooks
3. Events + public RSVP + member list + `/a/{handle}`
4. Recaps + points + tiers + public wall and leaderboard
