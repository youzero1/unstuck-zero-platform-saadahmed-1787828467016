# Fix the builder: add your Anthropic key

## What's wrong

The builder returns `Error: ANTHROPIC_API_KEY not configured` before any generation starts.

Confirmed by reading the code and this project's secrets list:

- `generate-code`, `generate-code-architect`, `generate-code-chain`, `generate-schema`, and `generate-questions` all read `ANTHROPIC_API_KEY` and hard-fail when it is missing.
- The shared router (`_shared/aiRouter.ts`) supports Anthropic direct and OpenRouter.
- Neither `ANTHROPIC_API_KEY` nor `OPENROUTER_API_KEY` exists in this project's secrets today.

So the builder cannot work regardless of prompt or model tier — nothing is wrong with the builder logic itself.

## The fix

Since you have an Anthropic key, no code changes are needed.

1. **Store the key** — I'll open a secure form for you to paste your Anthropic key, saved as `ANTHROPIC_API_KEY` (starts with `sk-ant-`). It is stored server-side only and never reaches the browser.
2. **Redeploy the AI edge functions** so they pick up the new secret: `generate-code`, `generate-code-architect`, `generate-code-chain`, `generate-schema`, `generate-questions`.
3. **Verify** by running a real prompt in `/builder` and confirming files stream in with no `not configured` error, then checking the function logs for a successful Anthropic call.

## Notes

- The router already falls back across Claude Sonnet -> Haiku per tier, so a single key covers fast/standard/premium.
- BYOK (per-user keys in subscription settings) keeps working and overrides the platform key.
- Optional follow-up, not part of this fix: add an `OPENROUTER_API_KEY` as a fallback provider so builds survive Anthropic outages.
