# Zero-Cost Preview Architecture: Team Explanation

## Goal
Produce a concise, team-ready explanation of how SUMMON renders website previews at essentially zero infrastructure cost, suitable for a proof-of-concept review.

## Deliverable
A markdown document saved to `/mnt/documents/zero-cost-preview-explained.md` with the following sections:

1. **The old problem** — why hosted bundlers (Sandpack/CodeSandbox, remote containers, WebContainers) cost money or fail at scale.
2. **Our approach** — client-side bundling with `esbuild-wasm` inside a Web Worker, dependency resolution via `esm.sh` import maps, and rendering through an isolated `iframe srcdoc`.
3. **Step-by-step flow** — from generated files to visible preview, with a simple ASCII diagram.
4. **Why it is zero-cost** — no server-side compute per preview, no persistent build runner, no npm install, CDN assets cached by the browser.
5. **What the browser does** — short explanation of the bundler plugin, virtual file system, `@/` alias resolution, and auto-repair loop.
6. **Limitations and trade-offs** — runtime bundling speed, esm.sh compatibility, no backend runtime in the preview, Tailwind CDN constraints.
7. **Comparison table** — Sandpack vs WebContainers vs esbuild-wasm (cost, reliability, complexity).
8. **Code pointers** — `src/components/IframePreview.tsx` and `src/lib/preview/bundler.ts`.

## Acceptance Criteria
- Document is written in plain English, no jargon without explanation.
- Includes a clear "zero cost" argument with concrete cost drivers removed.
- Includes a diagram showing files → bundler → import map → iframe.
- References the actual implementation files and key functions (`buildPreviewDocument`, `bundleProject`).
- Suitable to paste into Notion, Confluence, or a slide deck.

## Notes
- No code changes to the app itself.
- Tone should match previous handoff documents (direct, no historical narrative, assumes reader knows nothing about the old system).
