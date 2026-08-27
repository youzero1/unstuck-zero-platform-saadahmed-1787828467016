# ⚡ SUMMON — Chrome Extension

**Summon a Dev Anywhere.** Get live developer help from any website — Lovable, Replit, GitHub, localhost, anywhere.

## Setup

1. Open Chrome → `chrome://extensions/`
2. Enable **Developer mode** (top-right toggle)
3. Click **Load unpacked** → select this `summon-chrome-extension/` folder
4. The ⚡ SUMMON icon appears in your toolbar

## Usage

- **Floating button**: An orange ⚡ button appears on every page (bottom-right). Click it to summon a dev.
- **Popup**: Click the toolbar icon to sign in with Google, view credits, and manage sessions.
- **Side panel**: Full chat experience in Chrome's side panel.

## How it works

1. Click the floating ⚡ button on any page
2. Describe your problem — context (URL, page title, selected text) is auto-captured
3. Optionally take a screenshot
4. Hit **Summon a Dev** — you're matched with a live developer
5. Chat in real-time right from the page

## Architecture

- **Manifest V3** with service worker
- **Shadow DOM** content script (no style conflicts with host pages)
- **Supabase** backend (auth, database, real-time)
- **Google OAuth** via `chrome.identity`

## Files

| File | Purpose |
|------|---------|
| `manifest.json` | Extension manifest (MV3) |
| `background.js` | Service worker — auth, API calls, screenshots |
| `content.js` | Floating button + panel (shadow DOM) |
| `popup.html/js` | Toolbar popup — login, stats |
| `sidepanel.html/js` | Side panel chat |
| `styles.css` | Minimal (shadow DOM handles content styles) |
| `icons/` | Extension icons (16/32/48/128px) |

## Brand

- Dark theme: `#0A0A0A`
- Orange accent: `#F97316`
- Fonts: Pixelify Sans (headings), Inter (body)
