# Keep "Summon a Dev" front of mind without covering the preview

## The problem

The Summon button is a floating pill pinned to the bottom-right of the whole builder screen. It sits on top of everything, so depending on the layout it lands over the chat input, the preview toolbar, or content inside the app being previewed. Sometimes it looks fine, sometimes it covers something important.

## The fix

Stop treating it as a floating overlay and give it a real home, plus a smart floating fallback.

**1. Primary spot: the preview toolbar**
Add a permanent "Summon a Dev" button in the preview panel's top bar, in the accent color so it still reads as the main action. It is always visible, never covers anything, and sits right next to the thing the user is looking at when they get stuck.

**2. Floating pill becomes secondary and polite**
- It only shows when the preview toolbar button is off screen (mobile, or when the preview panel is hidden).
- It shrinks to a small circular icon after a few seconds of no activity, and expands back to the full label on hover, on tap, or when a build finishes or errors.
- It is offset so it never lands on the chat input or the preview tool strip.
- It can be nudged out of the way: a small drag handle lets it snap to bottom-left instead, remembered per user.

**3. Make it front of mind at the right moment**
- When a build fails or the user sends two follow-up messages about the same problem, the pill pulses once and expands with "Stuck? Summon a dev" for a few seconds, then settles back down.
- No permanent animation or glow, so it does not become visual noise.

## Technical notes

- `src/pages/Builder.tsx` line ~1586 holds the current fixed FAB. The button moves into the preview panel header and a slimmer floating version stays for small screens.
- The floating version gets `bottom` spacing computed from the mobile panel bar so it clears the chat input and the tool strip.
- Collapse state uses a short idle timer plus hover/focus; expand triggers fire on build error and on repeated user prompts.
- Side preference stored in localStorage; no schema changes.
