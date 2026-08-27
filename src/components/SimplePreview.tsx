/**
 * SimplePreview, renders multi-file React projects in a plain iframe.
 * 
 * Strategy: Bundle all .tsx/.ts/.jsx/.js files into inline <script type="module">
 * blocks using esm.sh CDN for React/ReactDOM. CSS files become <style> tags.
 * No WebContainers, no Sandpack, no special headers needed. Works everywhere including mobile.
 */
import { useEffect, useState, useRef, useMemo } from "react";
import { motion } from "framer-motion";
import PixelMascot from "@/components/PixelMascot";

interface SimplePreviewProps {
  files: Record<string, string>;
  framework: "html" | "react-vite";
  isGenerating?: boolean;
}

// Transform JSX/TSX to plain JS using a lightweight approach:
// We use Babel standalone loaded in the iframe for JSX transformation
function buildHtml(files: Record<string, string>, framework: string): string {
  if (framework === "html") {
    // For plain HTML, just return index.html
    return files["index.html"] || files["public/index.html"] || "<p>No index.html found</p>";
  }

  // Collect CSS
  const cssFiles = Object.entries(files)
    .filter(([name]) => name.endsWith(".css"))
    .map(([, content]) => content);

  // Strip Tailwind directives (@tailwind, @apply, @layer) that won't work without a build step
  const cleanCss = cssFiles.join("\n").replace(/@tailwind[^;]*;/g, "").replace(/@apply[^;]*;/g, "/* @apply stripped */").replace(/@layer\s+\w+\s*\{[^}]*\}/g, "");

  // Find main entry and App component
  const appFile = files["src/App.tsx"] || files["src/App.jsx"] || files["src/App.ts"] || files["src/App.js"] || "";
  
  // Collect all component files
  const componentFiles = Object.entries(files)
    .filter(([name]) => /^src\/.*\.(tsx|jsx|ts|js)$/.test(name) && !name.includes("main.") && !name.includes("vite-env"))
    .sort(([a], [b]) => {
      // App.tsx last since it imports others
      if (a.includes("App.")) return 1;
      if (b.includes("App.")) return -1;
      return 0;
    });

  // Build module map: each file becomes a blob URL module  
  // We use a simpler approach: inline everything into a single script with Babel
  const allCode = componentFiles.map(([name, content]) => {
    return `// --- ${name} ---\n${content}`;
  }).join("\n\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Preview</title>
  <script src="https://unpkg.com/react@18/umd/react.development.js"><\/script>
  <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"><\/script>
  <script src="https://unpkg.com/@babel/standalone@7/babel.min.js"><\/script>
  <link href="https://cdn.jsdelivr.net/npm/tailwindcss@3/dist/tailwind.min.css" rel="stylesheet" />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Inter', system-ui, sans-serif; }
    ${cleanCss}
  </style>
</head>
<body>
  <div id="root"></div>
  <script type="text/babel" data-type="module" data-presets="react,typescript">
    ${sanitizeForScript(allCode)}
    
    // Mount
    try {
      const root = ReactDOM.createRoot(document.getElementById('root'));
      root.render(React.createElement(App));
    } catch(e) {
      document.getElementById('root').innerHTML = '<div style="padding:2rem;font-family:system-ui"><h2 style="color:#F97316">Preview Error</h2><pre style="margin-top:1rem;font-size:13px;color:#999;white-space:pre-wrap">' + e.message + '</pre></div>';
    }
  <\/script>
</body>
</html>`;
}

function sanitizeForScript(code: string): string {
  // Remove import/export statements (we're using global React/ReactDOM)
  return code
    // Remove import statements
    .replace(/^import\s+.*?from\s+['"][^'"]+['"];?\s*$/gm, "")
    .replace(/^import\s+['"][^'"]+['"];?\s*$/gm, "")
    // Remove export default/named
    .replace(/^export\s+default\s+/gm, "")
    .replace(/^export\s+(?:const|function|class|let|var|type|interface)\s+/gm, "const ")
    .replace(/^export\s*\{[^}]*\};?\s*$/gm, "")
    // Remove TypeScript type-only imports and type annotations that break Babel
    .replace(/^import\s+type\s+.*$/gm, "")
    // Remove : Type annotations from function params (rough but works for preview)
    // Keep this conservative, only strip obvious patterns
    .replace(/:\s*React\.FC(?:<[^>]*>)?/g, "")
    .replace(/:\s*React\.ReactNode/g, "")
    .replace(/:\s*React\.MouseEvent(?:<[^>]*>)?/g, "")
    .replace(/:\s*React\.ChangeEvent(?:<[^>]*>)?/g, "")
    // Fix closing script tags in string literals
    .replace(/<\/script>/g, "<\\/script>");
}

export default function SimplePreview({ files, framework, isGenerating }: SimplePreviewProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const prevHtmlRef = useRef<string>("");

  const html = useMemo(() => {
    try {
      return buildHtml(files, framework);
    } catch (e: any) {
      setError(e.message);
      return "";
    }
  }, [files, framework]);

  // Only update iframe when html actually changes
  useEffect(() => {
    if (!html || html === prevHtmlRef.current) return;
    prevHtmlRef.current = html;
    setLoading(true);
    setError(null);
  }, [html]);

  const handleLoad = () => {
    setLoading(false);
  };

  const handleError = () => {
    setError("Preview failed to load");
    setLoading(false);
  };

  if (!html && !error) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center px-6">
        <PixelMascot size="lg" mood="happy" className="mb-4 opacity-50" />
        <p className="text-muted-foreground text-sm">No files to preview yet</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative">
      {/* Loading overlay */}
      {(loading || isGenerating) && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-background/80 backdrop-blur-xs">
          <PixelMascot size="md" mood="building" className="mb-3" />
          <p className="text-sm text-muted-foreground animate-pulse">
            {isGenerating ? "Building..." : "Loading preview..."}
          </p>
        </div>
      )}

      {error && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-background p-6">
          <PixelMascot size="md" mood="confused" className="mb-3" />
          <p className="text-sm text-red-400 text-center max-w-sm">{error}</p>
        </div>
      )}

      <iframe
        ref={iframeRef}
        srcDoc={html}
        sandbox="allow-scripts allow-forms allow-same-origin"
        className="border-0 w-full h-full bg-white rounded-lg"
        title="Preview"
        onLoad={handleLoad}
        onError={handleError}
      />

      {/* Generating progress bar */}
      {isGenerating && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-accent/20 overflow-hidden z-20">
          <motion.div
            className="h-full bg-accent"
            initial={{ x: "-100%" }}
            animate={{ x: "100%" }}
            transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
            style={{ width: "40%" }}
          />
        </div>
      )}
    </div>
  );
}
