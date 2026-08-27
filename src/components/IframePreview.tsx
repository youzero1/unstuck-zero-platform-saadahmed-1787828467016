/**
 * IframePreview renders the generated multi-file project inside an iframe.
 *
 * Bundling is done by esbuild-wasm (see src/lib/preview/bundler.ts), so real
 * TypeScript/JSX parsing handles type-only files, path aliases, circular
 * imports, and `</script>` in string literals. npm dependencies stay external
 * and are resolved in the iframe through an esm.sh import map.
 */
import { useMemo, useState, useCallback, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import PixelMascot from "@/components/PixelMascot";
import { bundleProject } from "@/lib/preview/bundler";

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
  "react/jsx-dev-runtime": "react@18.3.1/jsx-dev-runtime",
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
  "react-router-dom": "react-router-dom@6.28.0?external=react,react-dom",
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
  deps.add("react/jsx-dev-runtime");

  const importRegex = /(?:import|from)\s+['"]([^./][^'"]*)['"]/g;
  for (const content of Object.values(files)) {
    let match: RegExpExecArray | null;
    while ((match = importRegex.exec(content)) !== null) {
      const specifier = match[1];
      if (!specifier || specifier.startsWith("@/")) continue;
      deps.add(specifier);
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
 * Finds an entry point, or synthesizes one when the generated app only has an
 * App component. Mutates `sourceFiles` when it adds the bootstrap file.
 */
function resolveEntryPoint(sourceFiles: Record<string, string>): string | null {
  const knownEntries = [
    "src/main.tsx", "src/main.ts", "src/main.jsx", "src/main.js",
    "src/index.tsx", "src/index.ts", "src/index.jsx", "src/index.js",
    "main.tsx", "main.jsx", "index.tsx", "index.jsx",
  ];
  const existing = knownEntries.find((ep) => sourceFiles[ep]?.trim());
  if (existing) return existing;

  const appCandidates = [
    "src/App.tsx", "src/App.jsx", "src/app.tsx", "src/app.jsx",
    "App.tsx", "App.jsx",
  ];
  let appPath = appCandidates.find((p) => sourceFiles[p]?.trim());

  if (!appPath) {
    appPath = Object.keys(sourceFiles)
      .filter((p) => /\.(tsx|jsx)$/.test(p) && /export\s+default/.test(sourceFiles[p] || ""))
      .sort((a, b) => a.split("/").length - b.split("/").length)[0];
  }

  if (!appPath) return null;

  const bootstrapPath = "src/__summon_main.tsx";
  const importSpecifier = "/" + appPath.replace(/\.(tsx|jsx|ts|js)$/, "");
  sourceFiles[bootstrapPath] = `import { createRoot } from 'react-dom/client';
import App from '${importSpecifier}';

createRoot(document.getElementById('root')).render(<App />);
`;
  return bootstrapPath;
}

const CONFIG_FILES = new Set([
  "package.json", "tsconfig.json", "tsconfig.node.json", "vite.config.ts",
  "vite.config.js", "postcss.config.js", "tailwind.config.js", "tailwind.config.ts",
  "components.json", ".eslintrc.js", ".eslintrc.cjs", ".gitignore", "README.md",
]);

function normalizeFiles(files: Record<string, string>): Record<string, string> {
  const normalizedFiles: Record<string, string> = {};
  for (const [path, rawContent] of Object.entries(files)) {
    const normalized = path.startsWith("/") ? path.substring(1) : path;
    if (CONFIG_FILES.has(normalized)) continue;
    // Content can arrive as an object ({ code }/{ content }) from persisted
    // project state; coerce to a string so downstream string ops are safe.
    let content: string;
    if (typeof rawContent === "string") {
      content = rawContent;
    } else if (rawContent && typeof rawContent === "object") {
      const obj = rawContent as Record<string, unknown>;
      const inner = obj["code"] ?? obj["content"] ?? obj["value"] ?? obj["text"];
      content = typeof inner === "string" ? inner : "";
    } else {
      content = rawContent == null ? "" : String(rawContent);
    }
    normalizedFiles[normalized] = content;
  }
  return normalizedFiles;
}

function collectCss(normalizedFiles: Record<string, string>): string {
  const cssFiles: string[] = [];
  for (const [path, content] of Object.entries(normalizedFiles)) {
    if (!path.endsWith(".css")) continue;
    const cleaned = content
      .replace(/@tailwind\s+(base|components|utilities)\s*;/g, "")
      .replace(/@import\s+['"]tailwindcss[^'"]*['"];?/g, "")
      .trim();
    if (cleaned) cssFiles.push(`/* ${path} */\n${cleaned}`);
  }
  return cssFiles.join("\n\n");
}

function escapeScript(code: string): string {
  return code.replace(/<\/script/gi, "<\\/script");
}

export interface PreviewBuild {
  html: string;
  error: { message: string; file?: string; line?: number } | null;
}

/**
 * Bundles the project and returns a self-contained HTML document.
 * Async because bundling happens in the esbuild-wasm worker.
 */
export async function buildPreviewDocument(files: Record<string, string>): Promise<PreviewBuild> {
  const normalizedFiles = normalizeFiles(files);

  const sourceFiles: Record<string, string> = {};
  for (const [path, content] of Object.entries(normalizedFiles)) {
    if (/\.(tsx?|jsx?|json)$/.test(path)) sourceFiles[path] = content;
  }

  const entryPath = resolveEntryPoint(sourceFiles);
  if (!entryPath) {
    return {
      html: buildFallbackHTML(normalizedFiles, "No React component found to render yet"),
      error: null,
    };
  }

  const { code, error } = await bundleProject(sourceFiles, entryPath);
  if (error) {
    return { html: buildFallbackHTML(normalizedFiles, "Build failed"), error };
  }

  const importMapJSON = JSON.stringify(
    { imports: buildImportMap(detectDependencies(normalizedFiles)) },
    null,
    2,
  );
  const cssContent = collectCss(normalizedFiles);

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>SUMMON Preview</title>
  <script src="https://cdn.tailwindcss.com"><\/script>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Inter', system-ui, -apple-system, sans-serif; }
    ${cssContent}
  </style>
  <script type="importmap">
${importMapJSON}
  <\/script>
</head>
<body>
  <div id="root"></div>
  <script>
    function __summonReport(kind, message, file) {
      try { parent.postMessage({ source: 'summon-preview', kind: kind, message: message, file: file }, '*'); } catch (e) {}
    }
    window.addEventListener('error', function (e) {
      __summonReport('runtime', (e.error && e.error.message) || e.message || 'Unknown error', e.filename || '');
    });
    window.addEventListener('unhandledrejection', function (e) {
      var r = e.reason;
      __summonReport('runtime', (r && r.message) ? r.message : String(r), '');
    });
  <\/script>
  <script type="module">
${escapeScript(code)}
    try { parent.postMessage({ source: 'summon-preview', kind: 'ready' }, '*'); } catch (e) {}
  <\/script>
</body>
</html>`;

  return { html, error: null };
}

/** Backwards-compatible helper used for pop-out preview and publishing. */
export async function buildPreviewHTML(
  files: Record<string, string>,
  _hasDatabase?: boolean,
): Promise<string> {
  const { html } = await buildPreviewDocument(files);
  return html;
}

function buildFallbackHTML(files: Record<string, string>, reason: string): string {
  const fileList = Object.keys(files).slice(0, 15)
    .map((f) => `<div style="padding:6px 10px;margin:3px 0;background:#f8f9fa;border-radius:6px;font-family:monospace;font-size:13px;border-left:3px solid #f97316;">${f}</div>`)
    .join("");
  const more = Object.keys(files).length > 15
    ? `<div style="padding:6px;color:#999;font-size:13px;">...and ${Object.keys(files).length - 15} more</div>` : "";

  return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<style>body{font-family:system-ui;padding:30px;background:#fff;margin:0;color:#333}.container{max-width:500px;margin:0 auto}h2{color:#f97316;margin-bottom:8px}.reason{background:#fef3cd;border:1px solid #ffc107;border-radius:8px;padding:12px;margin:16px 0;font-size:14px}</style></head><body>
<div class="container"><h2>App Generated</h2><div class="reason">${reason}</div>
<p style="font-size:14px;color:#666;margin-bottom:12px">Your ${Object.keys(files).length} files are ready.</p>
${fileList}${more}</div></body></html>`;
}

export default function IframePreview({ files, framework, isGenerating, hasDatabase: _hasDatabase }: IframePreviewProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const prevFilesRef = useRef<string>("");
  const updateTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const handleRefresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  const filesHash = useMemo(() => {
    const keys = Object.keys(files).sort();
    return keys.map((k) => `${k}:${files[k]?.length || 0}`).join("|");
  }, [files]);

  // Debounce rebuilds after the last file change.
  useEffect(() => {
    if (filesHash === prevFilesRef.current) return;
    const delay = isGenerating ? 2000 : 300;
    clearTimeout(updateTimerRef.current);
    updateTimerRef.current = setTimeout(() => {
      prevFilesRef.current = filesHash;
      setRefreshKey((k) => k + 1);
    }, delay);
    return () => clearTimeout(updateTimerRef.current);
  }, [filesHash, isGenerating]);

  const wasGenerating = useRef(isGenerating);
  useEffect(() => {
    if (wasGenerating.current && !isGenerating) {
      clearTimeout(updateTimerRef.current);
      setTimeout(() => {
        prevFilesRef.current = filesHash;
        setRefreshKey((k) => k + 1);
      }, 300);
    }
    wasGenerating.current = isGenerating;
  }, [isGenerating, filesHash]);

  useEffect(() => {
    const handler = () => setRefreshKey((k) => k + 1);
    window.addEventListener("summon:force-preview-refresh", handler);
    return () => window.removeEventListener("summon:force-preview-refresh", handler);
  }, []);

  const [blobUrl, setBlobUrl] = useState<string>("");
  const [previewError, setPreviewError] = useState<{ message: string; file?: string; line?: number } | null>(null);
  const [isBundling, setIsBundling] = useState(false);
  const buildIdRef = useRef(0);
  const blobUrlRef = useRef<string>("");

  const publishHtml = useCallback((html: string) => {
    const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
    blobUrlRef.current = url;
    setBlobUrl(url);
  }, []);

  useEffect(() => () => {
    if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current);
  }, []);

  // Runtime errors reported from inside the preview iframe.
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const data = event.data;
      if (!data || data.source !== "summon-preview") return;
      if (data.kind === "ready") {
        setPreviewError(null);
        return;
      }
      if (!data.message) return;
      setPreviewError({ message: String(data.message), file: data.file || undefined });
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setPreviewError(null);

    const hasReactFiles = Object.keys(files).some((f) => /\.(tsx|jsx)$/.test(f));
    const effectiveFramework = hasReactFiles ? "react-vite" : framework;

    if (effectiveFramework === "html") {
      const content = files["index.html"] || Object.values(files)[0] || "";
      publishHtml(
        content.replace("</head>", '<meta name="viewport" content="width=device-width, initial-scale=1.0"></head>'),
      );
      return;
    }

    const hasSourceFiles = Object.keys(files).some((f) => /\.(tsx?|jsx?)$/.test(f));
    if (!hasSourceFiles) {
      publishHtml(buildFallbackHTML(files, "No source files found yet"));
      return;
    }

    // Keep the last working preview on screen while new code streams in.
    if (isGenerating) return;

    const currentBuildId = ++buildIdRef.current;
    setIsBundling(true);

    void (async () => {
      try {
        const { html, error } = await buildPreviewDocument(files);
        if (cancelled || currentBuildId !== buildIdRef.current) return;
        if (error) setPreviewError(error);
        publishHtml(html);
      } catch (err) {
        if (cancelled || currentBuildId !== buildIdRef.current) return;
        const message = err instanceof Error ? err.message : "Could not build the preview";
        setPreviewError({ message });
        publishHtml(buildFallbackHTML(files, message));
      } finally {
        if (!cancelled && currentBuildId === buildIdRef.current) setIsBundling(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [files, framework, refreshKey, isGenerating, publishHtml]);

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
        key={blobUrl}
        src={blobUrl || undefined}
        sandbox="allow-scripts allow-forms allow-popups allow-modals"
        className="border-0 w-full h-full bg-white rounded-xl"
        title="Preview"
      />
      {(isGenerating || isBundling) && <GeneratingOverlay label={isGenerating ? "Updating..." : "Bundling..."} />}
      {previewError && !isGenerating && (
        <PreviewErrorPanel
          message={previewError.message}
          file={previewError.file}
          line={previewError.line}
          onDismiss={() => setPreviewError(null)}
        />
      )}
      <RefreshButton onClick={handleRefresh} />
    </div>
  );
}

function PreviewErrorPanel({
  message,
  file,
  line,
  onDismiss,
}: {
  message: string;
  file?: string | undefined;
  line?: number | undefined;
  onDismiss: () => void;
}) {
  // Let the Summon button know this is a good moment to speak up.
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("summon:preview-error"));
  }, []);

  const handleFix = () => {
    window.dispatchEvent(
      new CustomEvent("summon:fix-error", { detail: { message, file } }),
    );
  };


  const where = file ? ` in ${file}${line ? `:${line}` : ""}` : "";

  return (
    <div className="absolute bottom-3 left-3 right-16 z-20 rounded-lg border border-destructive/40 bg-background/95 p-3 backdrop-blur-xs">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-destructive">Preview error{where}</p>
          <p className="mt-1 text-xs text-muted-foreground break-words line-clamp-3">{message}</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            onClick={handleFix}
            className="rounded-md bg-accent px-2.5 py-1.5 text-xs font-medium text-accent-foreground hover:opacity-90"
          >
            Fix this
          </button>
          <button
            onClick={onDismiss}
            className="rounded-md border border-border px-2.5 py-1.5 text-xs text-muted-foreground hover:bg-muted"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}

function GeneratingOverlay({ label = "Updating..." }: { label?: string }) {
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
        {label}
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
