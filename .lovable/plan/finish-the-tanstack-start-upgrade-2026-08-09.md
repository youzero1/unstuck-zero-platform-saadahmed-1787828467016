# Finish the TanStack Start upgrade

The upgrade is most of the way done. The app's pages, routing, styling and most
behind-the-scenes services have already been moved over. What's left is the last
batch of services plus the final checks.

## Remaining work

1. **Finish moving the last six services.** Their new versions are already
   written; six places in the app still call the old ones and need to be pointed
   at the new versions:
   - GitHub push (push modal)
   - Question generation (requirements gathering)
   - Challenge runner (developer challenges)
   - App deploy (builder)
   - Database provisioning (two call sites)
   - Schema generation

2. **Remove the old copies** of only those services from the project source, and
   update the migration record so it reflects what moved and what stayed.
   Nothing is deleted from the live backend — the old services stay deployed as a
   safety net until you say to clean up.

3. **Run the four completion checks**: production build, full typecheck, a
   server-render check on every page, and a browser runtime check.

4. **Flip the project onto the new stack** and report the results.

## What stays where it is

Debug endpoints and the migration runner stay on the existing backend — they have
no in-app callers, so their addresses are treated as load-bearing.

## Technical detail

- Rewrite the six call sites from `supabase.functions.invoke(...)` / raw
  `fetch('/functions/v1/...')` to the matching `src/lib/*.functions.ts`
  server functions via `useServerFn` (or direct call in non-component code).
- Delete the migrated `supabase/functions/<name>/` directories and set their
  `outcome` to `"migrated"` in
  `.lovable/migrate-to-tanstack/edge-function-classification.json`.
- Gates: `bun run build`, `bunx tsc --noEmit`, curl probe of each route for 200,
  runtime-error check after hydration. No `@ts-nocheck`, no loosening strict mode.
- Write `.lovable/project.json` with `template: tanstack_start_ts_current` only
  after all gates pass, then record completion.
