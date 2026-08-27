Run the full deploy pipeline via `scripts/deploy.sh` to build, push to GitHub, and deploy to Vercel production.

1. Fix the current TypeScript build errors first:
   - `src/hooks/useAIBuilder.ts`: align the `architect` object shape with `exactOptionalPropertyTypes` (ensure optional `approvedPlan` allows `undefined`).
   - `src/lib/builderEngine.ts`: access `import.meta.env` variables via bracket notation (`['VITE_USE_FLARE_ENGINE']`, `['VITE_FLARE_ENGINE_URL']`).
   - `src/lib/builderEngine.ts`: coerce `signal` to `AbortSignal | null` on fetch calls to satisfy `RequestInit` types.
2. Verify `VERCEL_TOKEN` is exported in the environment.
3. Run `npm run build` to produce the latest production build.
4. Stage and commit any remaining changes with a deploy message.
5. Push the current branch to `origin main` on GitHub.
6. Run `npx vercel build --prod --yes --token "$VERCEL_TOKEN"` to prepare the Vercel output.
7. Run `npx vercel deploy --prod --prebuilt --yes --token "$VERCEL_TOKEN"` to deploy to production.

If `VERCEL_TOKEN` is missing, step 2 will fail and the user will need to provide the token before continuing.