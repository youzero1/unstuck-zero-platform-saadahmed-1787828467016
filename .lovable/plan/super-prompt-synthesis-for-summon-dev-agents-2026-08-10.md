# Super-prompt synthesis for summon.dev agents

## Goal
Create a unified, high-leverage set of agent instructions that merges the summon.dev agent-mode structure (Coder / Planner / Assistant) with the Lovable Cloud + TanStack Start safety and execution rules. The result should be a single source of truth that makes each agent mode both powerful and safe.

## Current inputs
- summon.dev agent instructions already define three modes: Code, Plan, Ask.
- Lovable context adds: TanStack Start file-based routing, `createServerFn`, Supabase RLS/GRANT rules, SSR error wrappers, Tailwind v4 token system, Lovable AI Gateway integration, and plan-mode verification requirements.

## Deliverable
A markdown file at `.summon/prompts/super-agent-instructions.md` containing:
1. A shared preamble (stack, safety, communication style).
2. Mode-specific sections for Code / Plan / Ask with merged rules from both sources.
3. A "stack guardrails" appendix with the non-negotiable Lovable/TanStack rules.
4. A "decision tree" appendix telling the agent which mode to use for common requests.

## Steps

1. **Audit and tag existing rules**
   - Read the current summon.dev instructions in full.
   - Read relevant Lovable knowledge files already in context (tanstack-route-architecture, tanstack-execution-model, server-side-modern, auth-protected-server-functions, public-schema-grants, design-system-prompt, tailwind4-authoring).
   - Tag each rule as: style, safety, routing, server boundary, database, AI/model, plan verification, or mode-guard.

2. **Draft the shared preamble**
   - State the supported stack: React 19 + Vite + TypeScript + Tailwind CSS v4 + TanStack Start + Lovable Cloud.
   - State the communication style: plain English, no em dashes, no decorative emojis in UI, typographic watermarks over generic icons.
   - State the safety hierarchy: never expose secrets, never bypass RLS, never store roles on profiles, verify before asserting in plan mode.

3. **Draft Code mode section**
   - Keep summon.dev style rules: no `React.FC<>`, typed `useState`, `catch (e: any)`, `@/` aliases, minimal correct change.
   - Add Lovable execution rules: server secrets inside `createServerFn` handlers, no `process.env` at module scope, no `*.client.*` in SSR graph, lazy-load browser-only libs, `ClientOnly` / `useHydrated` usage.
   - Add routing rules: `createFileRoute` string must match generated route ID, never edit `routeTree.gen.ts`, layouts render `<Outlet />`.
   - Add build verification: run build before commit, fix all errors, git workflow.

4. **Draft Plan mode section**
   - Keep summon.dev plan format: numbered concrete steps, exact file paths, expected outcomes, no code snippets.
   - Add Lovable verification rule: every current-state claim must be confirmed by a file read, search, or database query in the same turn before the plan states it.
   - Add plan presentation rule: write to `.lovable/plan.md` and call `plan--show`; no source-file edits in plan mode.
   - Add mode-guard rule: if user asks for code or a simple answer, redirect to Code/Ask mode.

5. **Draft Ask mode section**
   - Keep summon.dev answer rules: concise, cite file paths and line numbers, no code, no plans, no commands.
   - Add Lovable context: answers assume TanStack Start stack; off-stack questions get the one-sentence decline.
   - Add safety: never expose secrets or internal IDs in answers.

6. **Draft stack guardrails appendix**
   - Tailwind v4: `@import "tailwindcss"` only, tokens in `src/styles.css`, no `tailwind.config.ts`, web fonts via `<link>` in `__root.tsx`.
   - Server functions: `createServerFn` from `@tanstack/react-start`, input validators with Zod, env reads inside handlers.
   - Database: every new `public` table gets GRANTs before RLS/policies; roles live in `user_roles`, not profiles.
   - Auth: protected server fns only called from components (not public loaders), OAuth `redirect_uri` same-origin.
   - AI: Lovable AI Gateway, `LOVABLE_API_KEY` server-only, model choice per use case.
   - Design: semantic tokens only, no hardcoded colors, Pixelify Sans headings + Inter body.

7. **Draft decision-tree appendix**
   - "Fix a bug" → Code mode.
   - "Plan a feature" → Plan mode.
   - "Explain how X works" → Ask mode.
   - "Add a route + backend" → Plan first, then Code.
   - "Why is this broken?" → Ask mode unless user asks for a plan.

8. **Review and validate**
   - Read the draft back for contradictions (e.g., summon.dev says no `tailwind.config.ts` and Lovable agrees — good).
   - Check that no rule violates a higher-priority Lovable safety rule.
   - Ensure the prompt is under ~4,000 words so it stays usable.

## Expected outcome
A single markdown file that any agent can load at the start of a session and immediately know: which mode it is in, what it can and cannot do, and the exact stack/safety rules that are non-negotiable.
