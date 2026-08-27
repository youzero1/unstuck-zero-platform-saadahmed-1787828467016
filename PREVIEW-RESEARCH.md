# Preview System Research & Architecture Decision

## Date: 2026-02-24

## Problem
Sandpack (@codesandbox/sandpack-react) preview has been broken for 8+ fix attempts. Generated React code is valid (works in blob URL new tab) but Sandpack won't render it inline.

## Research Findings

### How Other Platforms Do It

| Platform | Approach | Details |
|----------|----------|---------|
| **Lovable** | Iframe sandbox + AST | Client-side AST with Babel/SWC, renders in sandboxed iframe, Tailwind parser for styles |
| **bolt.new** | WebContainers | Full Node.js runtime in browser via StackBlitz WebContainers. Heavy but complete |
| **v0.dev** | Iframe sandbox | Sandboxed iframe with server-side rendering, isolated dev server per edit |
| **Replit** | Cloud container | Remote container with terminal, not in-browser |
| **CodeSandbox/Sandpack** | Hosted bundler (wss://wm.codesandbox.io) | Client sends files, bundler compiles, sends back to iframe |

### Sandpack Known Issues
1. **Bundler connection failures** - wss://wm.codesandbox.io can fail silently → blank iframe
2. **initMode: "lazy"** causes delayed/missing initialization
3. **Key instability** - changing `key` prop remounts provider, loses bundler connection
4. **Template conflicts** - custom files can conflict with vite-react-ts template config files
5. **GitHub issue #1229** - open issue about blank previews in production
6. **No error surface** - errors often silent, no feedback to user

### Root Causes in Our Code
- `initMode: "lazy"` instead of `"immediate"`
- `sandpackKey` includes content hash → remounts on every file change
- Skipping package.json prevents dependency resolution
- Error boundary references `this.state.error` in functional component context (bug)
- Massive debug logging adds noise, doesn't fix anything

## Architecture Decision: **Option C — Iframe-based Preview with CDN Bundling**

### Why Not the Others?
- **Option A (Fix Sandpack)**: 8 failed attempts. Sandpack's hosted bundler is a black box with known reliability issues. Even if fixed, we depend on CodeSandbox's infrastructure.
- **Option B (WebContainers)**: Overkill. 10MB+ library, complex setup, patent/license concerns. We don't need a full Node.js runtime.
- **Option D (Other library)**: No mature alternative exists that's simpler than rolling our own.

### Why Option C?
- **Zero external dependencies** for bundling (no hosted bundler)
- **Sucrase** for fast JSX/TypeScript transpilation (5-10x faster than Babel, works in-browser)
- **esm.sh** for CDN-based dependency resolution (import maps)
- **iframe srcdoc** for isolation
- **Tailwind CDN** for styles (already used)
- **100% client-side** — no network dependency for preview rendering

### Architecture
```
Files (Record<string, string>)
    ↓
[Build HTML document]
    - Import map from esm.sh for all dependencies
    - Tailwind CDN script
    - Sucrase loaded in iframe for runtime transpilation
    - All source files inlined as module scripts
    ↓
[iframe srcdoc]
    - Sucrase transpiles JSX/TS at runtime
    - Import map resolves bare imports to esm.sh
    - React renders into #root
```

### Trade-offs
- **Pro**: Reliable, fast, no external service dependency, easy to debug
- **Pro**: Works offline (after initial CDN cache)
- **Con**: Runtime transpilation slightly slower than pre-bundled (but fast enough for preview)
- **Con**: Complex inter-file imports need module resolution logic
- **Con**: Some npm packages might not work via esm.sh (rare)

## Implementation Plan
1. Create `IframePreview.tsx` — new preview component
2. Build HTML document generator that:
   - Creates import map for detected dependencies
   - Inlines source files as blob URL modules
   - Uses Sucrase for JSX/TS transpilation
   - Loads Tailwind via CDN
3. Swap `SandpackPreview` usage in `Builder.tsx`
4. Keep old component as fallback (rename to `SandpackPreview.legacy.tsx`)
