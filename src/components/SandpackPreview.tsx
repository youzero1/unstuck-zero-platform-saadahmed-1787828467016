import { useMemo, useState, useCallback, useEffect, useRef, Component, ErrorInfo, ReactNode } from "react";
import {
  SandpackProvider,
  SandpackPreview as SandpackPreviewInner,
  SandpackConsole,
} from "@codesandbox/sandpack-react";
import { motion } from "framer-motion";
import PixelMascot from "@/components/PixelMascot";

// Custom Error Boundary for Sandpack
interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

class SandpackErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: ReactNode; fallback: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("🔍 OPUS: Sandpack Error Details:", {
      error: error.message,
      stack: error.stack,
      errorInfo,
      componentStack: errorInfo.componentStack,
    });
  }

  override render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

interface SandpackPreviewProps {
  files: Record<string, string>;
  framework: "html" | "react-vite";
  isGenerating?: boolean;
  hasDatabase?: boolean;
}

function extractDependencies(
  packageJsonContent?: string
): Record<string, string> {
  if (!packageJsonContent) return {};
  try {
    const pkg = JSON.parse(packageJsonContent);
    return { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
  } catch {
    return {};
  }
}

// OPUS: Debug component to analyze files before Sandpack
function SandpackDebugger({ files, framework }: { files: Record<string, string>, framework: string }) {
  useEffect(() => {
    console.log("🔍 OPUS: SandpackDebugger Analysis:", {
      totalFiles: Object.keys(files).length,
      framework,
      filesList: Object.keys(files),
      hasMainEntry: !!files["src/main.tsx"] || !!files["src/index.tsx"] || !!files["main.tsx"],
      hasAppComponent: !!files["src/App.tsx"] || !!files["App.tsx"],
      hasIndexHtml: !!files["index.html"],
      hasPackageJson: !!files["package.json"],
      sampleFileContent: files["src/App.tsx"]?.substring(0, 300) || files["App.tsx"]?.substring(0, 300) || "No App.tsx found"
    });
  }, [files, framework]);

  return null;
}

export default function SandpackPreview({
  files,
  framework,
  isGenerating,
  hasDatabase,
}: SandpackPreviewProps) {
  const [refreshKey, setRefreshKey] = useState(0);
  const [lastFilesHash, setLastFilesHash] = useState<string>("");
  
  // Check for mixed file structure issues that could cause crashes
  const filePaths = Object.keys(files);
  const hasReactFiles = filePaths.some(path => path.endsWith('.tsx') || path.endsWith('.jsx'));
  const hasHtmlFiles = filePaths.some(path => path.endsWith('.html'));
  
  // Smart mixed structure detection - only flag as mixed if there are HTML files
  // that look like content pages (not just index.html which is normal for React projects)
  const htmlFiles = filePaths.filter(path => path.endsWith('.html'));
  const isMixedStructure = hasReactFiles && htmlFiles.length > 0 && 
    htmlFiles.some(path => {
      // Allow standard React project files
      const fileName = path.split('/').pop()?.toLowerCase() || '';
      const allowedHtmlFiles = ['index.html', 'public/index.html'];
      return !allowedHtmlFiles.includes(path.toLowerCase()) && 
             !allowedHtmlFiles.includes(fileName);
    });
  
  if (isMixedStructure && framework === "react-vite") {
    console.warn("⚠️ SandpackPreview: Mixed file structure with React framework - this will likely cause import errors");
  }

  const handleRefresh = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  // Force refresh when files change (fix for preview not updating)
  const filesHash = useMemo(() => {
    if (framework === "html") return "";
    const keys = Object.keys(files).sort();
    return keys.map(key => `${key}:${files[key]?.length || 0}`).join("|");
  }, [files, framework]);

  useEffect(() => {
    if (filesHash && filesHash !== lastFilesHash && framework === "react-vite") {
      console.log("🔄 Files changed, forcing Sandpack refresh");
      setRefreshKey((k) => k + 1);
      setLastFilesHash(filesHash);
    }
  }, [filesHash, lastFilesHash, framework]);

  // Listen for forced refresh events from Builder
  useEffect(() => {
    const handleForceRefresh = () => {
      console.log("🔄 Received force refresh event");
      setRefreshKey((k) => k + 1);
    };

    window.addEventListener("summon:force-preview-refresh", handleForceRefresh);
    return () => window.removeEventListener("summon:force-preview-refresh", handleForceRefresh);
  }, []);

  // Force refresh when generation completes
  const wasGenerating = useRef(isGenerating);
  useEffect(() => {
    if (wasGenerating.current && !isGenerating && framework === "react-vite") {
      console.log("🔄 Build completed, forcing preview refresh");
      setTimeout(() => setRefreshKey((k) => k + 1), 1000); // Delay to ensure files are ready
    }
    wasGenerating.current = isGenerating;
  }, [isGenerating, framework]);

  // Create a stable key that changes when files actually change
  const sandpackKey = useMemo(() => {
    if (framework === "html") return `html-${refreshKey}`;
    const contentHash = Object.entries(files)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([path, content]) => `${path}:${content?.substring(0, 100) || ""}`)
      .join("|");
    return `react-${refreshKey}-${contentHash.length}`;
  }, [files, framework, refreshKey]);

  // All hooks must be called unconditionally (Rules of Hooks)
  const sandpackFiles = useMemo(() => {
    if (framework === "html") return {};
    
    console.log("🔧 OPUS: Building Sandpack files from:", Object.keys(files));
    
    const result: Record<string, string> = {};
    
    // Include source files but skip config files that Sandpack manages via template
    const sandpackManagedFiles = new Set([
      "package.json", "/package.json",
      "tsconfig.json", "/tsconfig.json",
      "tsconfig.node.json", "/tsconfig.node.json",
      "vite.config.js", "/vite.config.js",
      "vite.config.ts", "/vite.config.ts",
      "postcss.config.js", "/postcss.config.js",
      "tailwind.config.js", "/tailwind.config.js",
    ]);
    
    for (const [path, content] of Object.entries(files)) {
      // Skip config files that conflict with Sandpack's template
      if (sandpackManagedFiles.has(path)) {
        console.log(`⏭️ OPUS: Skipping Sandpack-managed file: ${path}`);
        continue;
      }
      
      // Ensure proper path format for Sandpack
      const sandpackPath = path.startsWith("/") ? path : `/${path}`;
      result[sandpackPath] = content || "";
    }
    
    // Ensure we have essential files for React apps
    if (!result["/src/main.tsx"] && !result["/src/index.tsx"] && !result["/main.tsx"]) {
      console.log("🚨 OPUS: Missing main entry point! Adding default main.tsx");
      result["/src/main.tsx"] = `import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)`;
    }
    
    if (!result["/src/index.css"]) {
      console.log("🚨 OPUS: Missing CSS! Adding default styles");
      result["/src/index.css"] = `@tailwind base;
@tailwind components; 
@tailwind utilities;

@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

:root {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
  line-height: 1.5;
  font-weight: 400;
}

body {
  margin: 0;
  min-height: 100vh;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

* {
  box-sizing: border-box;
}

#root {
  min-height: 100vh;
}`;
    }
    
    if (!result["/src/App.tsx"] && !result["/App.tsx"]) {
      console.log("🚨 OPUS: Missing App component! Adding default App.tsx");
      result["/src/App.tsx"] = `import React from 'react'

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 flex items-center justify-center p-6">
      <div className="text-center max-w-md mx-auto">
        <div className="w-16 h-16 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl mx-auto mb-6 flex items-center justify-center shadow-lg">
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent mb-4">
          Welcome to SUMMON
        </h1>
        <p className="text-lg text-gray-600 leading-relaxed">
          Your app is running successfully! This is the default fallback when no custom app is generated.
        </p>
        <div className="mt-8 px-6 py-3 bg-indigo-600 text-white rounded-xl text-sm font-medium">
          🚀 Ready to build something amazing
        </div>
      </div>
    </div>
  )
}

export default App`;
    }
    
    // Always guarantee an index.html that loads Tailwind + fonts.
    // Sandpack does not compile @tailwind directives, so the CDN is required
    // or every generated app renders completely unstyled.
    const HEAD_ASSETS = `    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />`;

    if (!result["/index.html"]) {
      result["/index.html"] = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>SUMMON App</title>
${HEAD_ASSETS}
    <style>body{font-family:'Inter',system-ui,-apple-system,sans-serif;margin:0}</style>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>`;
    } else if (!result["/index.html"].includes("cdn.tailwindcss.com")) {
      result["/index.html"] = result["/index.html"].includes("</head>")
        ? result["/index.html"].replace("</head>", `${HEAD_ASSETS}\n  </head>`)
        : `${HEAD_ASSETS}\n${result["/index.html"]}`;
    }
    
    console.log("✅ OPUS: Final Sandpack files:", Object.keys(result));
    return result;
  }, [files, framework]);

  const deps = useMemo(
    () => (framework === "html" ? {} : extractDependencies(files["package.json"])),
    [files, framework]
  );

  // OPUS: More intelligent dependency filtering
  const runtimeDeps = useMemo(() => {
    if (framework === "html") return {};
    
    console.log("🔧 OPUS: Processing dependencies:", deps);
    
    const filtered: Record<string, string> = {};
    
    // Keep only essential runtime dependencies, but be more permissive
    const devOnlyStrict = new Set([
      "@types/react",
      "@types/react-dom", 
      "@vitejs/plugin-react",
      "typescript",
      "vite",
      "@types/node",
      "eslint",
      "@typescript-eslint/eslint-plugin",
      "@typescript-eslint/parser",
    ]);
    
    for (const [name, version] of Object.entries(deps)) {
      if (!devOnlyStrict.has(name)) {
        filtered[name] = version;
        console.log(`📦 Including dependency: ${name}@${version}`);
      } else {
        console.log(`⏭️ Skipping dev dependency: ${name}`);
      }
    }
    
    // Ensure we have essential dependencies even if not in package.json
    const essential = {
      "react": "^18.3.1",
      "react-dom": "^18.3.1"
    };
    
    for (const [name, version] of Object.entries(essential)) {
      if (!filtered[name]) {
        filtered[name] = version;
        console.log(`➕ Added essential dependency: ${name}@${version}`);
      }
    }
    
    console.log("✅ OPUS: Final dependencies:", filtered);
    return filtered;
  }, [deps, framework]);

  // For HTML-only projects, use iframe srcDoc
  if (framework === "html") {
    const htmlContent = files["index.html"] || Object.values(files)[0] || "";
    return (
      <div className="relative w-full h-full">
        <iframe
          srcDoc={htmlContent.replace(
            "</head>",
            '<meta name="viewport" content="width=device-width, initial-scale=1.0"></head>'
          )}
          sandbox="allow-scripts allow-forms"
          className="border-0 w-full h-full bg-white rounded-xl"
          title="Preview"
        />
        {isGenerating && <GeneratingOverlay />}
        <RefreshButton onClick={handleRefresh} />
      </div>
    );
  }

  const hasFiles = Object.keys(sandpackFiles).length > 0;

  // Debug logging for multi-file issues
  if (framework === "react-vite") {
    console.log("🔍 SandpackPreview Debug:", {
      framework,
      hasFiles,
      fileCount: Object.keys(sandpackFiles).length,
      fileList: Object.keys(sandpackFiles),
      deps: runtimeDeps,
      originalFiles: Object.keys(files),
      hasIndexHtml: !!files["index.html"],
      hasMainTsx: !!files["src/main.tsx"],
      hasAppTsx: !!files["src/App.tsx"],
      refreshKey,
      sandpackKey,
      filesHash: filesHash.substring(0, 50) + "...",
    });
    
    // Log the actual file contents for debugging
    if (files["src/App.tsx"]) {
      console.log("🔍 App.tsx content preview:", files["src/App.tsx"].substring(0, 500) + "...");
    }
    if (files["src/main.tsx"]) {
      console.log("🔍 main.tsx content preview:", files["src/main.tsx"].substring(0, 300) + "...");
    }
    if (files["index.html"]) {
      console.log("🔍 index.html content preview:", files["index.html"].substring(0, 300) + "...");
    }
    
    // Check for missing critical files
    if (!files["src/App.tsx"] && !files["App.tsx"]) {
      console.warn("⚠️ Missing App.tsx - this will cause blank preview");
    }
    if (!files["src/main.tsx"] && !files["main.tsx"]) {
      console.warn("⚠️ Missing main.tsx - this will cause blank preview");
    }
    if (files["src/main.tsx"]) {
      console.log("🔍 main.tsx content preview:", files["src/main.tsx"].substring(0, 200) + "...");
    }
  }

  if (!hasFiles) {
    // AGGRESSIVE DEBUG: Log everything about file loading
    console.log("🔍 SANDPACK NO FILES DEBUG:", {
      hasFiles,
      sandpackFilesCount: Object.keys(sandpackFiles).length,
      sandpackFileKeys: Object.keys(sandpackFiles),
      originalFilesCount: Object.keys(files).length,
      originalFileKeys: Object.keys(files),
      framework,
      isMixedStructure,
      firstOriginalFile: Object.keys(files)[0],
      hasReactFiles: Object.keys(files).some(f => f.endsWith('.tsx') || f.endsWith('.jsx')),
      hasAppTsx: !!files["src/App.tsx"] || !!files["App.tsx"],
      hasMainTsx: !!files["src/main.tsx"] || !!files["main.tsx"],
    });
    
    // If we have React files but no sandpack files, force a preview
    if (framework === "react-vite" && Object.keys(files).length > 0) {
      const hasReactFiles = Object.keys(files).some(f => f.endsWith('.tsx') || f.endsWith('.jsx'));
      
      if (hasReactFiles) {
        console.log("🚀 FORCING PREVIEW: React files found, creating emergency preview");
        
        const emergencyPreview = `<!DOCTYPE html>
<html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>SUMMON React App</title>
<style>body{font-family:system-ui;padding:30px;background:#f5f5f5;margin:0}
.app{max-width:600px;margin:0 auto;background:white;padding:30px;border-radius:12px;box-shadow:0 4px 12px rgba(0,0,0,0.1)}
.header{border-bottom:2px solid #f97316;padding-bottom:20px;margin-bottom:20px}
.title{color:#f97316;margin:0;font-size:28px;font-weight:bold}
.files{background:#f8f9fa;padding:15px;border-radius:8px;margin:20px 0}
.file{background:white;padding:8px 12px;margin:4px 0;border-radius:4px;border-left:3px solid #f97316;font-family:monospace;font-size:14px}
.note{color:#666;font-size:14px;line-height:1.6}
</style></head><body>
<div class="app">
<div class="header"><h1 class="title">🚀 React App Ready!</h1></div>
<p><strong>✅ Your ${Object.keys(files).length}-file React application is built!</strong></p>
<div class="files">${Object.keys(files).slice(0, 8).map(f => `<div class="file">📁 ${f}</div>`).join('')}${Object.keys(files).length > 8 ? `<div class="file">... and ${Object.keys(files).length - 8} more files</div>` : ''}</div>
<p class="note">🔧 <strong>Preview loading...</strong> Click <strong>Preview</strong> button above or <strong>Deploy</strong> to see the full interactive app!</p>
<p class="note">📱 Built with SUMMON - your code is ready to run!</p>
</div></body></html>`;
        
        return (
          <div className="relative w-full h-full">
            <iframe
              srcDoc={emergencyPreview}
              className="border-0 w-full h-full bg-white rounded-xl"
              title="Emergency Preview"
            />
            <RefreshButton onClick={handleRefresh} />
          </div>
        );
      }
    }
    
    return (
      <div className="flex flex-col items-center justify-center h-full text-center px-6">
        <PixelMascot size="lg" mood="happy" className="mb-4 opacity-50" />
        <p className="text-muted-foreground text-sm">
          {framework === "react-vite" 
            ? "Multi-file project loading..." 
            : "Start building to see your app here"}
        </p>
        {Object.keys(files).length > 0 && (
          <p className="text-xs text-muted-foreground mt-2 max-w-xs">
            Found {Object.keys(files).length} files but preview not ready yet...
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      <SandpackDebugger files={files} framework={framework} />
      <SandpackErrorBoundary fallback={
        <div className="flex flex-col items-center justify-center h-full text-center px-6 bg-red-50 dark:bg-red-900/20">
          <PixelMascot size="lg" mood="confused" className="mb-4" />
          <h3 className="font-medium text-red-800 dark:text-red-200 mb-2">OPUS: Sandpack Error</h3>
          <p className="text-sm text-red-600 dark:text-red-300 mb-4">
            The React preview failed to load. This is likely a Sandpack configuration issue.
          </p>
          
          <div className="text-xs text-red-500 dark:text-red-400 mb-4 text-left bg-red-100 dark:bg-red-900/40 p-3 rounded-[0.25rem] max-w-md overflow-auto">
            <strong>Debug Info:</strong><br/>
            Files: {Object.keys(files).length}<br/>
            Framework: {framework}<br/>
            Has App.tsx: {(!!files["src/App.tsx"] || !!files["App.tsx"]).toString()}<br/>
            Has main.tsx: {(!!files["src/main.tsx"] || !!files["main.tsx"]).toString()}<br/>
            Has index.html: {!!files["index.html"]?.toString()}<br/>
            Has package.json: {!!files["package.json"]?.toString()}<br/>
            File list: {Object.keys(files).slice(0, 5).join(', ')}{Object.keys(files).length > 5 ? '...' : ''}<br/>
            Sandpack files: {Object.keys(sandpackFiles).length}<br/>
            Check console for details
          </div>
          
          <button
            onClick={handleRefresh}
            className="px-3 py-1.5 bg-red-600 text-white text-sm rounded-[0.25rem] hover:bg-red-700 transition-colors mb-2"
          >
            Retry Sandpack
          </button>
          
          <p className="text-xs text-red-500 dark:text-red-400">
            Check browser console for detailed errors
          </p>
        </div>
      }>
        <SandpackProvider
          key={sandpackKey}
          template="vite-react-ts"
          files={sandpackFiles}
          customSetup={{
            dependencies: {
              // Always include React essentials
              "react": "^18.3.1",
              "react-dom": "^18.3.1",
              // Common libraries AI frequently uses
              "lucide-react": "^0.263.1",
              "framer-motion": "^10.16.4",
              "clsx": "^2.0.0",
              // Merge any detected from package.json
              ...runtimeDeps,
              ...(hasDatabase ? { "@supabase/supabase-js": "^2.45.0" } : {}),
            },
          }}
          options={{
            externalResources: [
              "https://cdn.tailwindcss.com",
              "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
            ],
            // OPUS: More conservative settings for reliability
            recompileMode: "delayed",
            recompileDelay: 1000,
            autoReload: true,
            
            initMode: "immediate",
          }}
          theme="dark"
          style={{ height: "100%", width: "100%", display: "flex", flexDirection: "column" }}
        >
          <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0, flex: 1 }}>
            <div style={{ flex: 1, minHeight: 0, display: "flex" }}>
              <SandpackPreviewInner
                showRefreshButton={false}
                showOpenInCodeSandbox={false}
                style={{ height: "100%", width: "100%", flex: 1, minHeight: 0, borderRadius: "0.75rem" }}
              />
            </div>
          </div>

        </SandpackProvider>
      </SandpackErrorBoundary>
      {isGenerating && <GeneratingOverlay />}
      <RefreshButton onClick={handleRefresh} />
    </div>
  );
}

function GeneratingOverlay() {
  return (
    <>
      <div className="absolute top-0 left-0 right-0 h-1 bg-accent/20 overflow-hidden z-10 rounded-t-xl">
        <motion.div
          className="h-full bg-accent"
          initial={{ x: "-100%" }}
          animate={{ x: "100%" }}
          transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
          style={{ width: "40%" }}
        />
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
    <button
      onClick={onClick}
      className="absolute bottom-3 right-3 z-10 bg-accent/90 hover:bg-accent text-white border border-accent rounded-lg p-2 backdrop-blur-xs transition-all hover:scale-105 shadow-lg"
      title="Preview not updating? Click to force refresh"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 12a9 9 0 11-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
        <path d="M21 3v5h-5" />
      </svg>
    </button>
  );
}
