# Fix blank previews, fix deploy, and make hosting scalable

## What I confirmed

- The preview renders from an in-browser bundler (`src/components/IframePreview.tsx`). It only boots when a file named `src/main.tsx` (or a close variant) exists. Anything else falls back to a placeholder screen, which is the blank preview you are seeing.
- The preview iframe uses `sandbox="allow-scripts allow-forms allow-popups allow-modals"` with no error channel back to the app, so when the generated code throws, you get a blank frame and no message.
- Deploy is broken at the database level: `deployApp` writes `subdomain` and `last_deployed_at` onto the `projects` table, and neither column exists. Every deploy fails after the upload step.
- Deploy also pushes one Vercel project per app using a Vercel API token hardcoded in `src/lib/deployApp.server.ts`, pointed at `summon.dev`. That is both a leaked credential and the part that will not scale.
- `projects.is_public` already exists but nothing in the app reads or sets it, and there is no public gallery or remix flow.

## The scalable model

Two separate jobs, two different cost profiles.

**1. Iterating in the builder — costs us nothing.**
Keep compiling and running the app in the user's own browser. No container, no server per user. This is already the approach; it just needs to be reliable.

**2. Published sites — cheap static hosting, not one hosting project per user.**
Instead of creating a Vercel project per app (quota limits, per-project cost, slow), each published app becomes a folder of static files in Cloud storage, served through one wildcard route:

```text
builder (browser bundle)  ->  publish  ->  storage bucket /sites/<slug>/...
                                             |
                        one route: /s/<slug>/*  ->  streams file from storage, CDN cached
```

Cost per published site is a few kilobytes of storage plus cached bandwidth. A million projects is a storage bill, not a hosting bill.

## What gets built

**A. Preview reliability**
- Accept any reasonable entry point (`src/main.*`, `index.tsx`, `App.tsx` with a generated bootstrap, or a plain `index.html`) instead of requiring `src/main.tsx`.
- When no entry exists, synthesize one that mounts the app component, rather than showing a placeholder.
- Pipe runtime and build errors out of the iframe into a visible error panel with the actual message, plus a "Fix this" button that sends the error back to the builder chat.
- Show which file failed and keep the last working preview on screen instead of blanking.

**B. Deploy that actually works**
- Add the missing `projects` columns: `slug`, `visibility`, `published_at`, `remix_of`, `remix_count`.
- Replace the Vercel path with publish-to-storage: build the static bundle in the browser, upload files through an authenticated server function, and serve them from `/s/<slug>`.
- Move the Vercel token out of source into a secret (or drop Vercel entirely, which is my recommendation).
- Publish returns a real link the user can open and share immediately.

**C. Private / public toggle**
- Each project gets a visibility switch in the builder header: Private (default) or Public.
- Public also exposes an optional "Allow remixing" flag.
- Row-level rules: owners always see their own; anyone can read public projects; only published public projects are servable at `/s/<slug>`.

**D. Public gallery and remix**
- New `/explore` page listing public published projects with title, thumbnail, author, and remix count.
- Project detail view with a live embedded preview and an Open / Remix action.
- Remix copies the project files into a new project owned by the remixer, records `remix_of`, and bumps the original's `remix_count`. Only available when the original owner allowed remixing.

## Technical notes

- Storage: one bucket, public read on published paths only, writes only through the server function that checks ownership.
- Serving route: `src/routes/s/$slug/$.tsx` server handler streaming from storage with long cache headers and content-type by extension.
- Publishing stays cheap by uploading only changed files and never running a server-side build.
- The existing `deployApp` function is kept as a thin wrapper during the switch so old buttons do not break, then removed.
- Gallery reads go through a narrow public view exposing only safe columns (no owner email).

## Order of work

1. Preview entry-point detection and error surfacing (unblocks you today).
2. Schema: slug, visibility, remix fields, plus grants and policies.
3. Publish-to-storage plus the `/s/<slug>` serving route.
4. Visibility and remix toggles in the builder.
5. `/explore` gallery and remix action.
