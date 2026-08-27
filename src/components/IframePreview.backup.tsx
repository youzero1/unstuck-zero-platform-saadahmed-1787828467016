import { useMemo, useState, useCallback, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import PixelMascot from "@/components/PixelMascot";

interface IframePreviewProps {
  files: Record<string, string>;
  framework: "html" | "react-vite";
  isGenerating?: boolean;
  hasDatabase?: boolean;
}

const ESM_SH_BASE = "https://esm.sh";

const KNOWN_DEPS: Record<string, string> = {
  "react": "react@18.3.1",
  "react-dom": "react-dom@18.3.1",
  "react-dom/client": "react-dom@18.3.1/client",
  "react/jsx-runtime": "react@18.3.1/jsx-runtime",
  "@/lib/router-compat": "@/lib/router-compat@6.28.0?external=react,react-dom",
  "lucide-react": "lucide-react@0.462.0?external=react",
  "date-fns": "date-fns@4.1.0",
  "framer-motion": "framer-motion@11.15.0?external=react,react-dom",
  "clsx": "clsx@2.1.1",
  "tailwind-merge": "tailwind-merge@2.6.0",
  "class-variance-authority": "class-variance-authority@0.7.1",
  "@supabase/supabase-js": "@supabase/supabase-js@2.47.0",
  "sonner": "sonner@1.7.0?external=react,react-dom",
  "recharts": "recharts@2.15.0?external=react,react-dom",
  "zustand": "zustand@5.0.0?external=react",
  "@radix-ui/react-slot": "@radix-ui/react-slot@1.1.0?external=react,react-dom",
  "@radix-ui/react-dialog": "@radix-ui/react-dialog@1.1.2?external=react,react-dom",
  "@radix-ui/react-tabs": "@radix-ui/react-tabs@1.1.1?external=react,react-dom",
  "@radix-ui/react-tooltip": "@radix-ui/react-tooltip@1.1.4?external=react,react-dom",
  "@radix-ui/react-select": "@radix-ui/react-select@2.1.2?external=react,react-dom",
  "@radix-ui/react-dropdown-menu": "@radix-ui/react-dropdown-menu@2.1.2?external=react,react-dom",
  "@radix-ui/react-popover": "@radix-ui/react-popover@1.1.2?external=react,react-dom",
  "@radix-ui/react-checkbox": "@radix-ui/react-checkbox@1.1.2?external=react,react-dom",
  "@radix-ui/react-switch": "@radix-ui/react-switch@1.1.1?external=react,react-dom",
  "@radix-ui/react-label": "@radix-ui/react-label@2.1.0?external=react,react-dom",
  "@radix-ui/react-separator": "@radix-ui/react-separator@1.1.0?external=react,react-dom",
  "@radix-ui/react-avatar": "@radix-ui/react-avatar@1.1.1?external=react,react-dom",
  "@radix-ui/react-scroll-area": "@radix-ui/react-scroll-area@1.2.1?external=react,react-dom",
  "@radix-ui/react-accordion": "@radix-ui/react-accordion@1.2.1?external=react,react-dom",
  "@radix-ui/react-progress": "@radix-ui/react-progress@1.1.0?external=react,react-dom",
};

function detectDependencies(files: Record<string, string>): Set<string> {
  const deps = new Set<string>();
  deps.add("react");
  deps.add("react-dom");
  deps.add("react-dom/client");
  deps.add("react/jsx-runtime");

  const importRegex = /(?:import|from)\s+['"]([^./][^'"]*)['"]/g;
  for (const content of Object.values(files)) {
    let match;
    while ((match = importRegex.exec(content)) !== null) {
      const specifier = match[1];
      if (!specifier) continue;
      const parts = specifier.split("/");
      const pkgName = specifier.startsWith("@") ? `${parts[0]}/${parts[1]}` : parts[0]!;
      if (KNOWN_DEPS[specifier]) deps.add(specifier);
      else if (KNOWN_DEPS[pkgName]) deps.add(pkgName);
      else deps.add(specifier);
    }
  }
  return deps;
}

function buildImportMap(deps: Set<string>): Record<string, string> {
  const imports: Record<string, string> = {};
  for (const dep of deps) {
    if (KNOWN_DEPS[dep]) {
      imports[dep] = `${ESM_SH_BASE}/${KNOWN_DEPS[dep]}`;
    } else {
      const safeDep = dep.includes("?") ? dep : `${dep}?external=react,react-dom`;
      imports[dep] = `${ESM_SH_BASE}/${safeDep}`;
    }
  }
  return imports;
}

/**
 * Builds an in-browser bundled preview HTML.
 * 
 * Strategy: Instead of blob URLs (which break on circular/forward deps),
 * we use a MODULE REGISTRY pattern:
 * 1. Transpile all files with Babel (JSX/TS → JS)
 * 2. Wrap each in a factory function: `__register("path", (require, exports, module) => { ... })`
 * 3. Rewrite local imports to `__require("path")`
 * 4. External imports use native ESM import maps
 * 
 * This handles circular deps (partial exports visible) and ordering issues.
 */
function buildPreviewHTML(files: Record<string, string>, hasDatabase: boolean): string {
  const normalizedFiles: Record<string, string> = {};
  const CONFIG_FILES = new Set([
    "package.json", "tsconfig.json", "tsconfig.node.json", "vite.config.ts",
    "vite.config.js", "postcss.config.js", "tailwind.config.js", "tailwind.config.ts",
    "components.json", ".eslintrc.js", ".eslintrc.cjs", ".gitignore", "README.md",
  ]);

  for (const [path, content] of Object.entries(files)) {
    const normalized = path.startsWith("/") ? path.substring(1) : path;
    if (CONFIG_FILES.has(normalized)) continue;
    normalizedFiles[normalized] = content;
  }

  // Collect CSS
  const cssFiles: string[] = [];
  for (const [path, content] of Object.entries(normalizedFiles)) {
    if (path.endsWith(".css")) {
      const cleaned = content
        .replace(/@tailwind\s+(base|components|utilities)\s*;/g, "")
        .replace(/@import\s+['"]tailwindcss[^'"]*['"];?/g, "")
        .replace(/@layer\s+base\s*\{[^}]*\}/gs, "")
        .trim();
      if (cleaned) cssFiles.push(`/* ${path} */\n${cleaned}`);
    }
  }

  // Source files for bundling
  const sourceFiles: Record<string, string> = {};
  for (const [path, content] of Object.entries(normalizedFiles)) {
    if (path.match(/\.(tsx?|jsx?)$/)) {
      sourceFiles[path] = content;
    }
  }

  // Find entry point
  const entryPoints = ["src/main.tsx", "src/main.ts", "src/index.tsx", "src/index.ts", "main.tsx"];
  let entryPath = entryPoints.find(ep => sourceFiles[ep]);
  if (!entryPath) {
    return buildFallbackHTML(normalizedFiles, "No entry point found (src/main.tsx)");
  }

  const deps = detectDependencies(normalizedFiles);
  const importMap = buildImportMap(deps);
  const importMapJSON = JSON.stringify({ imports: importMap }, null, 2);
  const sourceFilesJSON = JSON.stringify(sourceFiles);
  const cssContent = cssFiles.join("\n\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>SUMMON Preview</title>
  <script src="https://cdn.tailwindcss.com"><\/script>
  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          colors: {
            border: "hsl(240 3.7% 15.9%)",
            input: "hsl(240 3.7% 15.9%)",
            ring: "hsl(240 4.9% 83.9%)",
            background: "hsl(240 10% 3.9%)",
            foreground: "hsl(0 0% 98%)",
            primary: { DEFAULT: "hsl(0 0% 98%)", foreground: "hsl(240 5.9% 10%)" },
            secondary: { DEFAULT: "hsl(240 3.7% 15.9%)", foreground: "hsl(0 0% 98%)" },
            destructive: { DEFAULT: "hsl(0 62.8% 30.6%)", foreground: "hsl(0 0% 98%)" },
            muted: { DEFAULT: "hsl(240 3.7% 15.9%)", foreground: "hsl(240 5% 64.9%)" },
            accent: { DEFAULT: "hsl(240 3.7% 15.9%)", foreground: "hsl(0 0% 98%)" },
            card: { DEFAULT: "hsl(240 10% 3.9%)", foreground: "hsl(0 0% 98%)" },
          },
          borderRadius: { lg: "0.5rem", md: "calc(0.5rem - 2px)", sm: "calc(0.5rem - 4px)" },
        }
      }
    };
  <\/script>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Inter', system-ui, -apple-system, sans-serif; }
    ${cssContent}
  </style>
  <script type="importmap">
  ${importMapJSON}
  <\/script>
  <script src="https://cdn.jsdelivr.net/npm/@babel/standalone@7.26.0/babel.min.js"><\/script>
</head>
<body>
  <div id="root"></div>
  
  <script type="module">
    // === SUMMON Module Registry Bundler ===
    // Handles circular deps, forward refs, and proper resolution
    
    const SOURCE_FILES = ${sourceFilesJSON};
    const FILE_KEYS = Object.keys(SOURCE_FILES);
    
    // Module registry
    const modules = {};      // path → { exports, loaded, loading, factory }
    const externalCache = {}; // bare specifier → promise<module>
    
    // Resolve a specifier to a source file path
    function resolve(specifier, fromFile) {
      if (!specifier.startsWith('.') && !specifier.startsWith('/') && !specifier.startsWith('@/')) {
        return null; // bare/external
      }
      
      let resolved = specifier;
      if (resolved.startsWith('@/')) {
        resolved = 'src/' + resolved.substring(2);
      } else if (resolved.startsWith('./') || resolved.startsWith('../')) {
        const fromDir = fromFile.substring(0, fromFile.lastIndexOf('/') + 1) || '';
        // Combine paths and normalize
        const combined = fromDir + resolved;
        const parts = combined.split('/');
        const normalized = [];
        for (const p of parts) {
          if (p === '' || p === '.') continue;
          if (p === '..') { normalized.pop(); continue; }
          normalized.push(p);
        }
        resolved = normalized.join('/');
      } else if (resolved.startsWith('/')) {
        resolved = resolved.substring(1);
      }
      
      // Try exact + extensions
      const exts = ['', '.tsx', '.ts', '.jsx', '.js', '/index.tsx', '/index.ts', '/index.jsx', '/index.js'];
      for (const ext of exts) {
        const c = resolved + ext;
        if (SOURCE_FILES[c] !== undefined) return c;
      }
      // Try with/without src/ prefix
      for (const ext of exts) {
        if (SOURCE_FILES['src/' + resolved + ext] !== undefined) return 'src/' + resolved + ext;
        if (resolved.startsWith('src/') && SOURCE_FILES[resolved.substring(4) + ext] !== undefined) {
          return resolved.substring(4) + ext;
        }
      }
      return null;
    }
    
    // Async require: loads a local module (handles circular deps via partial exports)
    async function requireLocal(path) {
      if (modules[path]?.loaded) return modules[path].exports;
      if (modules[path]?.loading) return modules[path].exports; // circular, return partial
      
      if (!modules[path]) {
        console.warn('[SUMMON] Module not found:', path);
        return {};
      }
      
      modules[path].loading = true;
      
      try {
        await modules[path].factory(modules[path].exports);
        modules[path].loaded = true;
      } catch (err) {
        console.error('[SUMMON] Error executing', path, ':', err.message);
        // Provide a fallback component so the app doesn't crash entirely
        modules[path].exports.default = modules[path].exports.default || function() { return null; };
        modules[path].loaded = true;
      }
      
      return modules[path].exports;
    }
    
    // Load an external (npm) module via native ESM import
    async function requireExternal(specifier) {
      if (externalCache[specifier]) return externalCache[specifier];
      try {
        const mod = await import(specifier);
        externalCache[specifier] = mod;
        return mod;
      } catch (err) {
        console.warn('[SUMMON] Failed to load external:', specifier, err.message);
        return {};
      }
    }
    
    // Universal require: resolves local or external
    async function requireModule(specifier, fromFile) {
      // CSS imports → no-op
      if (specifier.endsWith('.css')) return {};
      
      const localPath = resolve(specifier, fromFile);
      if (localPath) return requireLocal(localPath);
      return requireExternal(specifier);
    }
    
    // === BOOT ===
    try {
      // Wait for Babel
      if (!self.Babel) {
        await new Promise((resolve, reject) => {
          const t = setInterval(() => { if (self.Babel) { clearInterval(t); resolve(); } }, 50);
          setTimeout(() => { clearInterval(t); reject(new Error('Babel timeout')); }, 8000);
        });
      }
      
      console.log('[SUMMON] Files:', FILE_KEYS.length, FILE_KEYS);
      
      // STEP 1: Transpile all files and register them
      for (const [filePath, content] of Object.entries(SOURCE_FILES)) {
        if (filePath.endsWith('.css')) continue;
        if (!content?.trim()) continue;
        
        let code;
        try {
          const isTS = filePath.endsWith('.ts') || filePath.endsWith('.tsx');
          const isJSX = filePath.endsWith('.jsx') || filePath.endsWith('.tsx');
          const presets = [];
          if (isTS) presets.push(['typescript', { isTSX: isJSX, allExtensions: true }]);
          if (isJSX && !isTS) presets.push('react');
          if (isTS && isJSX) presets.push('react');
          
          const result = self.Babel.transform(content, {
            presets,
            filename: filePath,
            sourceType: 'module',
          });
          code = result.code;
        } catch (err) {
          console.error('[SUMMON] Transpile error in', filePath, ':', err.message);
          code = 'export default function() { return null; }';
        }
        
        // Rewrite imports/exports to use our async require system
        // We wrap the whole module in an async factory function
        const rewritten = rewriteToRegistry(code, filePath);
        
        const exportObj = {};
        // Define a getter so circular refs see updates
        const mod = { exports: exportObj, loaded: false, loading: false, factory: null };
        
        // Create the factory function
        // The factory receives the exports object and populates it
        try {
          mod.factory = new Function('__exports', '__require', '__filename',
            '"use strict"; return (async () => {\\n' + rewritten + '\\n})();'
          ).bind(null, exportObj, 
            (spec) => requireModule(spec, filePath),
            filePath
          );
        } catch (err) {
          console.error('[SUMMON] Factory creation error in', filePath, ':', err.message);
          mod.factory = async () => {};
          mod.loaded = true;
        }
        
        modules[filePath] = mod;
      }
      
      console.log('[SUMMON] Registered', Object.keys(modules).length, 'modules');
      
      // STEP 2: Execute entry point (which recursively loads deps)
      const entryPoints = ['src/main.tsx', 'src/main.ts', 'src/index.tsx', 'src/index.ts', 'main.tsx'];
      let entry = entryPoints.find(ep => modules[ep]);
      
      if (!entry) {
        throw new Error('No entry point. Registered: ' + Object.keys(modules).join(', '));
      }
      
      console.log('[SUMMON] Booting:', entry);
      await requireLocal(entry);
      console.log('[SUMMON] App started!');
      
    } catch (err) {
      console.error('[SUMMON] Fatal:', err);
      const root = document.getElementById('root');
      if (root) {
        root.innerHTML = '<div style="padding:24px;font-family:system-ui;color:#ef4444;background:#fef2f2;border-radius:12px;margin:20px;border:1px solid #fecaca;"><h2 style="margin:0 0 8px;font-size:18px;">Preview Error</h2><pre style="font-size:13px;white-space:pre-wrap;background:#fff;padding:12px;border-radius:8px;border:1px solid #fecaca;">' + err.message + '</pre><p style="margin-top:12px;font-size:13px;color:#666;">Try the Pop-out Preview or Deploy button.</p></div>';
      }
    }
    
    /**
     * Rewrite ES module syntax to work with our registry.
     * Converts:
     *   import React from 'react'           → const React = (await __require('react')).default ?? (await __require('react'));
     *   import { useState } from 'react'     → const { useState } = await __require('react');
     *   import * as Foo from './foo'          → const Foo = await __require('./foo');
     *   import './styles.css'                 → await __require('./styles.css');
     *   export default X                      → __exports.default = X;
     *   export { X, Y }                       → Object.assign(__exports, { X, Y });
     *   export const Z = ...                  → const Z = ...; __exports.Z = Z;
     */
    function rewriteToRegistry(code, filePath) {
      let result = code;
      
      // Handle: import X from 'y'
      result = result.replace(
        /import\\s+(\\w+)\\s+from\\s+['"]([^'"]+)['"]\\s*;?/g,
        (_, name, spec) => {
          return 'const ' + name + ' = await (async()=>{const m=await __require("' + spec + '");return m.default??m})();';
        }
      );
      
      // Handle: import { A, B as C } from 'y'
      result = result.replace(
        /import\\s+\\{([^}]+)\\}\\s+from\\s+['"]([^'"]+)['"]\\s*;?/g,
        (_, names, spec) => {
          return 'const {' + names + '} = await __require("' + spec + '");';
        }
      );
      
      // Handle: import * as X from 'y'
      result = result.replace(
        /import\\s+\\*\\s+as\\s+(\\w+)\\s+from\\s+['"]([^'"]+)['"]\\s*;?/g,
        (_, name, spec) => {
          return 'const ' + name + ' = await __require("' + spec + '");';
        }
      );
      
      // Handle: import 'y' (side effect)
      result = result.replace(
        /import\\s+['"]([^'"]+)['"]\\s*;?/g,
        (_, spec) => 'await __require("' + spec + '");'
      );
      
      // Handle: import default + named: import React, { useState } from 'react'
      result = result.replace(
        /import\\s+(\\w+)\\s*,\\s*\\{([^}]+)\\}\\s+from\\s+['"]([^'"]+)['"]\\s*;?/g,
        (_, def, names, spec) => {
          return 'const __m=await __require("' + spec + '");const ' + def + '=__m.default??__m;const {' + names + '}=__m;';
        }
      );
      
      // Handle: export default function X() { ... }
      result = result.replace(
        /export\\s+default\\s+function\\s+(\\w+)/g,
        (_, name) => '__exports.default = ' + name + '; function ' + name
      );
      // Handle: export default class X { ... }
      result = result.replace(
        /export\\s+default\\s+class\\s+(\\w+)/g,
        (_, name) => '__exports.default = ' + name + '; class ' + name
      );
      // Handle: export default <identifier>;
      result = result.replace(
        /export\\s+default\\s+(\\w+)\\s*;/g,
        '__exports.default = $1;'
      );
      // Handle: export default <expression>
      result = result.replace(
        /export\\s+default\\s+/g,
        '__exports.default = '
      );
      
      // Handle: export { X, Y, Z }
      result = result.replace(
        /export\\s+\\{([^}]+)\\}\\s*;?/g,
        (_, names) => {
          const pairs = names.split(',').map(n => {
            const parts = n.trim().split(/\\s+as\\s+/);
            const local = parts[0].trim();
            const exported = (parts[1] || parts[0]).trim();
            return exported + ':' + local;
          });
          return 'Object.assign(__exports,{' + pairs.join(',') + '});';
        }
      );
      
      // Handle: export const/let/var X = ...
      result = result.replace(
        /export\\s+(const|let|var)\\s+(\\w+)\\s*=/g,
        (_, keyword, name) => keyword + ' ' + name + ' = __exports.' + name + ' ='
      );
      
      // Handle: export function X
      result = result.replace(
        /export\\s+function\\s+(\\w+)/g,
        (_, name) => '__exports.' + name + ' = ' + name + '; function ' + name
      );
      
      // Handle: export { X } from 'y' (re-exports)
      result = result.replace(
        /export\\s+\\{([^}]+)\\}\\s+from\\s+['"]([^'"]+)['"]\\s*;?/g,
        (_, names, spec) => {
          return '(async()=>{const __re=await __require("' + spec + '");' + 
            names.split(',').map(n => {
              const parts = n.trim().split(/\\s+as\\s+/);
              const local = parts[0].trim();
              const exported = (parts[1] || parts[0]).trim();
              return '__exports.' + exported + '=__re.' + local + ';';
            }).join('') + '})();';
        }
      );
      
      // Handle: export * from 'y'
      result = result.replace(
        /export\\s+\\*\\s+from\\s+['"]([^'"]+)['"]\\s*;?/g,
        (_, spec) => '(async()=>{const __re=await __require("' + spec + '");Object.assign(__exports,__re)})();'
      );
      
      return result;
    }
  <\/script>
</body>
</html>`;
}

function buildFallbackHTML(files: Record<string, string>, reason: string): string {
  const fileList = Object.keys(files).slice(0, 15)
    .map(f => `<div style="padding:6px 10px;margin:3px 0;background:#f8f9fa;border-radius:6px;font-family:monospace;font-size:13px;border-left:3px solid #f97316;">${f}</div>`)
    .join("");
  const more = Object.keys(files).length > 15
    ? `<div style="padding:6px;color:#999;font-size:13px;">...and ${Object.keys(files).length - 15} more</div>` : "";

  return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<style>body{font-family:system-ui;padding:30px;background:#fff;margin:0;color:#333}.container{max-width:500px;margin:0 auto}h2{color:#f97316;margin-bottom:8px}.reason{background:#fef3cd;border:1px solid #ffc107;border-radius:8px;padding:12px;margin:16px 0;font-size:14px}</style></head><body>
<div class="container"><h2>App Generated!</h2><div class="reason">${reason}</div>
<p style="font-size:14px;color:#666;margin-bottom:12px">Your ${Object.keys(files).length} files are ready. Click <strong>Deploy</strong> or <strong>Preview</strong> to see the full app.</p>
${fileList}${more}</div></body></html>`;
}

export default function IframePreview({ files, framework, isGenerating, hasDatabase }: IframePreviewProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const prevFilesRef = useRef<string>("");

  const handleRefresh = useCallback(() => setRefreshKey(k => k + 1), []);

  const updateTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const filesHash = useMemo(() => {
    const keys = Object.keys(files).sort();
    return keys.map(k => `${k}:${files[k]?.length || 0}`).join("|");
  }, [files]);

  useEffect(() => {
    if (filesHash === prevFilesRef.current) return;
    const delay = isGenerating ? 2000 : 500;
    clearTimeout(updateTimerRef.current);
    updateTimerRef.current = setTimeout(() => {
      prevFilesRef.current = filesHash;
      setRefreshKey(k => k + 1);
    }, delay);
    return () => clearTimeout(updateTimerRef.current);
  }, [filesHash, isGenerating]);

  const wasGenerating = useRef(isGenerating);
  useEffect(() => {
    if (wasGenerating.current && !isGenerating) {
      clearTimeout(updateTimerRef.current);
      setTimeout(() => {
        prevFilesRef.current = filesHash;
        setRefreshKey(k => k + 1);
      }, 300);
    }
    wasGenerating.current = isGenerating;
  }, [isGenerating, filesHash]);

  useEffect(() => {
    const handler = () => setRefreshKey(k => k + 1);
    window.addEventListener("summon:force-preview-refresh", handler);
    return () => window.removeEventListener("summon:force-preview-refresh", handler);
  }, []);

  // Defer heavy preview HTML generation to avoid freezing the main thread
  const [htmlContent, setHtmlContent] = useState("");
  const buildIdRef = useRef(0);

  useEffect(() => {
    const hasReactFiles = Object.keys(files).some(f => f.match(/\.(tsx|jsx)$/));
    const effectiveFramework = hasReactFiles ? "react-vite" : framework;

    if (effectiveFramework === "html") {
      const content = files["index.html"] || Object.values(files)[0] || "";
      setHtmlContent(content.replace("</head>", '<meta name="viewport" content="width=device-width, initial-scale=1.0"></head>'));
      return;
    }

    const hasSourceFiles = Object.keys(files).some(f => f.match(/\.(tsx?|jsx?)$/));
    if (!hasSourceFiles) {
      setHtmlContent(buildFallbackHTML(files, "No source files found yet"));
      return;
    }

    if (isGenerating) {
      setHtmlContent(buildFallbackHTML(files, "Building... preview will appear when done"));
      return;
    }

    // Build preview HTML asynchronously to avoid freezing
    const currentBuildId = ++buildIdRef.current;
    setHtmlContent(buildFallbackHTML(files, "Preparing preview..."));
    
    const timer = setTimeout(() => {
      if (currentBuildId !== buildIdRef.current) return; // stale
      try {
        const html = buildPreviewHTML(files, hasDatabase || false);
        if (currentBuildId === buildIdRef.current) {
          setHtmlContent(html);
        }
      } catch (err) {
        console.error("[SUMMON] Preview build error:", err);
        setHtmlContent(buildFallbackHTML(files, "Preview error, try the Pop-out button"));
      }
    }, 100); // 100ms delay lets React render the loading state first

    return () => clearTimeout(timer);
  }, [files, framework, hasDatabase, refreshKey, isGenerating]);

  if (!Object.keys(files).length) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center px-6">
        <PixelMascot size="lg" mood="happy" className="mb-4 opacity-50" />
        <p className="text-muted-foreground text-sm">Start building to see your app here</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      <iframe
        ref={iframeRef}
        key={refreshKey}
        srcDoc={htmlContent}
        sandbox="allow-scripts allow-forms allow-popups allow-modals"
        className="border-0 w-full h-full bg-white rounded-xl"
        title="Preview"
      />
      {isGenerating && <GeneratingOverlay />}
      <RefreshButton onClick={handleRefresh} />
    </div>
  );
}

function GeneratingOverlay() {
  return (
    <>
      <div className="absolute top-0 left-0 right-0 h-1 bg-accent/20 overflow-hidden z-10 rounded-t-xl">
        <motion.div className="h-full bg-accent" initial={{ x: "-100%" }} animate={{ x: "100%" }}
          transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }} style={{ width: "40%" }} />
      </div>
      <div className="absolute top-3 right-3 z-10 bg-black/60 text-white text-xs px-3 py-1.5 rounded-full flex items-center gap-2 backdrop-blur-xs">
        <span className="inline-flex gap-0.5">
          <span className="w-1 h-1 bg-accent rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
          <span className="w-1 h-1 bg-accent rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
          <span className="w-1 h-1 bg-accent rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
        </span>
        Updating...
      </div>
    </>
  );
}

function RefreshButton({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick}
      className="absolute bottom-3 right-3 z-10 bg-accent/90 hover:bg-accent text-white border border-accent rounded-lg p-2 backdrop-blur-xs transition-all hover:scale-105 shadow-lg"
      title="Refresh preview">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 12a9 9 0 11-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
        <path d="M21 3v5h-5" />
      </svg>
    </button>
  );
}
