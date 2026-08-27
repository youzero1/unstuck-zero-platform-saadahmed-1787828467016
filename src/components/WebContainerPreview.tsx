import { useEffect, useState, useRef, useCallback } from "react";
import { WebContainer } from "@webcontainer/api";
import { motion } from "framer-motion";
import PixelMascot from "@/components/PixelMascot";
import IframePreview from "@/components/IframePreview";

interface WebContainerPreviewProps {
  files: Record<string, string>;
  framework: "html" | "react-vite";
  isGenerating?: boolean;
  hasDatabase?: boolean;
}

type LoadingState = 
  | "idle" 
  | "booting" 
  | "mounting" 
  | "installing" 
  | "starting" 
  | "ready" 
  | "error";

interface TerminalOutput {
  type: 'stdout' | 'stderr';
  content: string;
}

// Singleton WebContainer instance
let webContainerInstance: WebContainer | null = null;
let webContainerBootPromise: Promise<WebContainer> | null = null;

const getWebContainer = async (): Promise<WebContainer> => {
  if (webContainerInstance) {
    return webContainerInstance;
  }
  
  if (webContainerBootPromise) {
    return webContainerBootPromise;
  }
  
  webContainerBootPromise = WebContainer.boot();
  webContainerInstance = await webContainerBootPromise;
  return webContainerInstance;
};

export default function WebContainerPreview({
  files,
  framework,
  isGenerating,
  hasDatabase,
}: WebContainerPreviewProps) {
  const [loadingState, setLoadingState] = useState<LoadingState>("idle");
  const [serverUrl, setServerUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [terminalOutput, setTerminalOutput] = useState<TerminalOutput[]>([]);
  const [isSupported, setIsSupported] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  
  const lastFilesRef = useRef<Record<string, string>>({});
  const processRef = useRef<any>(null);
  const webContainerRef = useRef<WebContainer | null>(null);
  const wasGeneratingRef = useRef(isGenerating);

  // Check WebContainer support, needs SharedArrayBuffer + crossOriginIsolated
  useEffect(() => {
    const checkSupport = () => {
      // WebContainers require SharedArrayBuffer (not available on iOS Safari)
      const hasSharedArrayBuffer = typeof SharedArrayBuffer !== 'undefined';
      // WebContainers require cross-origin isolation headers
      const isCrossOriginIsolated = typeof crossOriginIsolated !== 'undefined' && crossOriginIsolated;
      // Mobile detection, WebContainers are too heavy for mobile anyway
      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || window.innerWidth < 768;
      
      const supported = hasSharedArrayBuffer && isCrossOriginIsolated && !isMobile;
      console.log(`WebContainer support: SharedArrayBuffer=${hasSharedArrayBuffer}, crossOriginIsolated=${isCrossOriginIsolated}, mobile=${isMobile} → ${supported ? 'YES' : 'NO, falling back to Sandpack'}`);
      setIsSupported(supported);
    };
    
    checkSupport();
  }, []);

  const addTerminalOutput = useCallback((type: 'stdout' | 'stderr', content: string) => {
    setTerminalOutput(prev => [...prev, { type, content }]);
  }, []);

  const clearTerminalOutput = useCallback(() => {
    setTerminalOutput([]);
  }, []);

  // Check if files have actually changed (deep comparison)
  const filesChanged = useCallback(() => {
    const currentKeys = Object.keys(files).sort();
    const lastKeys = Object.keys(lastFilesRef.current).sort();
    
    if (currentKeys.length !== lastKeys.length) return true;
    if (!currentKeys.every(key => lastKeys.includes(key))) return true;
    
    return currentKeys.some(key => files[key] !== lastFilesRef.current[key]);
  }, [files]);

  // Generate package.json for React projects
  const generatePackageJson = useCallback(() => {
    if (framework === "html") return null;
    
    // Use existing package.json if provided, otherwise generate default
    if (files["package.json"]) {
      return files["package.json"];
    }
    
    return JSON.stringify({
      "name": "summon-app",
      "private": true,
      "version": "0.0.0",
      "type": "module",
      "scripts": {
        "dev": "vite",
        "build": "vite build",
        "preview": "vite preview"
      },
      "dependencies": {
        "react": "^18.3.1",
        "react-dom": "^18.3.1"
      },
      "devDependencies": {
        "@types/react": "^18.3.3",
        "@types/react-dom": "^18.3.0",
        "@vitejs/plugin-react": "^4.3.1",
        "typescript": "^5.2.2",
        "vite": "^5.4.8"
      }
    }, null, 2);
  }, [files, framework]);

  // Generate vite.config.ts for React projects
  const generateViteConfig = useCallback(() => {
    if (framework === "html") return null;
    
    return `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 3000
  }
})`;
  }, [framework]);

  // Convert files to WebContainer format
  const convertFilesToWebContainer = useCallback(() => {
    const containerFiles: Record<string, any> = {};
    
    if (framework === "html") {
      // For HTML projects, just copy files directly
      for (const [path, content] of Object.entries(files)) {
        containerFiles[path] = {
          file: {
            contents: content
          }
        };
      }
    } else {
      // For React projects, ensure proper structure
      
      // Add package.json
      const packageJson = generatePackageJson();
      if (packageJson) {
        containerFiles["package.json"] = {
          file: { contents: packageJson }
        };
      }
      
      // Add vite.config.ts
      const viteConfig = generateViteConfig();
      if (viteConfig) {
        containerFiles["vite.config.ts"] = {
          file: { contents: viteConfig }
        };
      }
      
      // Add source files
      for (const [path, content] of Object.entries(files)) {
        // Skip package.json and config files that we generate
        if (path === "package.json" || 
            path === "vite.config.ts" || 
            path === "vite.config.js" ||
            path === "tsconfig.json") {
          continue;
        }
        
        containerFiles[path] = {
          file: { contents: content }
        };
      }
      
      // Ensure we have essential files
      if (!containerFiles["src/main.tsx"] && !containerFiles["main.tsx"]) {
        containerFiles["src/main.tsx"] = {
          file: {
            contents: `import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)`
          }
        };
      }
      
      if (!containerFiles["src/App.tsx"] && !containerFiles["App.tsx"]) {
        containerFiles["src/App.tsx"] = {
          file: {
            contents: `import React from 'react'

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
          Your app is running successfully!
        </p>
      </div>
    </div>
  )
}

export default App`
          }
        };
      }
      
      if (!containerFiles["src/index.css"]) {
        containerFiles["src/index.css"] = {
          file: {
            contents: `@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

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
}`
          }
        };
      }
      
      if (!containerFiles["index.html"]) {
        containerFiles["index.html"] = {
          file: {
            contents: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>SUMMON App</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>`
          }
        };
      }
    }
    
    return containerFiles;
  }, [files, framework, generatePackageJson, generateViteConfig]);

  // Main function to setup and run the container
  const setupWebContainer = useCallback(async () => {
    try {
      setError(null);
      clearTerminalOutput();
      
      // Don't restart during generation
      if (isGenerating && wasGeneratingRef.current) {
        console.log("🔄 Skipping restart during generation");
        return;
      }
      
      console.log("🚀 Setting up WebContainer");
      setLoadingState("booting");
      
      // Get or create WebContainer instance
      const webContainer = await getWebContainer();
      webContainerRef.current = webContainer;
      
      setLoadingState("mounting");
      addTerminalOutput('stdout', '📁 Mounting files...');
      
      // Convert and mount files
      const containerFiles = convertFilesToWebContainer();
      await webContainer.mount(containerFiles);
      
      // Update last files reference
      lastFilesRef.current = { ...files };
      
      if (framework === "html") {
        // For HTML projects, serve directly
        setLoadingState("starting");
        
        // Start a basic static server
        const process = await webContainer.spawn('npx', ['serve', '-p', '3000', '.'], {
          terminal: {
            cols: 80,
            rows: 24,
          },
        });
        processRef.current = process;
        
        // Listen to server output
        process.output.pipeTo(new WritableStream({
          write(data) {
            addTerminalOutput('stdout', data);
          }
        }));
        
        // Wait for server to start
        await new Promise((resolve) => setTimeout(resolve, 2000));
        
        setServerUrl('http://localhost:3000');
        setLoadingState("ready");
        
      } else {
        // For React projects, run npm install and dev server
        setLoadingState("installing");
        addTerminalOutput('stdout', '📦 Installing dependencies...');
        
        const installProcess = await webContainer.spawn('npm', ['install'], {
          terminal: {
            cols: 80,
            rows: 24,
          },
        });
        
        // Stream install output
        installProcess.output.pipeTo(new WritableStream({
          write(data) {
            addTerminalOutput('stdout', data);
          }
        }));
        
        // Wait for install to complete
        const installResult = await installProcess.exit;
        if (installResult !== 0) {
          throw new Error(`npm install failed with exit code ${installResult}`);
        }
        
        setLoadingState("starting");
        addTerminalOutput('stdout', '🚀 Starting dev server...');
        
        // Start the dev server
        const devProcess = await webContainer.spawn('npm', ['run', 'dev'], {
          terminal: {
            cols: 80,
            rows: 24,
          },
        });
        processRef.current = devProcess;
        
        // Stream dev server output
        devProcess.output.pipeTo(new WritableStream({
          write(data) {
            addTerminalOutput('stdout', data);
            
            // Look for server ready indication
            if (data.includes('Local:') || data.includes('localhost:3000')) {
              setServerUrl('http://localhost:3000');
              setLoadingState("ready");
            }
          }
        }));
        
        // Wait for server to be ready (fallback if output parsing fails)
        setTimeout(() => {
          if (loadingState === "starting") {
            setServerUrl('http://localhost:3000');
            setLoadingState("ready");
          }
        }, 10000);
      }
      
    } catch (error: any) {
      console.error("WebContainer setup failed:", error);
      setError(error.message || "Failed to setup WebContainer");
      setLoadingState("error");
      addTerminalOutput('stderr', `Error: ${error.message || "Setup failed"}`);
    }
  }, [files, framework, isGenerating, addTerminalOutput, clearTerminalOutput]);

  // Cleanup function
  const cleanup = useCallback(() => {
    if (processRef.current) {
      try {
        processRef.current.kill();
        processRef.current = null;
      } catch (e) {
        console.warn("Failed to kill process:", e);
      }
    }
    setServerUrl(null);
    setLoadingState("idle");
  }, []);

  // Force refresh handler
  const handleRefresh = useCallback(() => {
    cleanup();
    setRefreshKey(prev => prev + 1);
    setTimeout(() => setupWebContainer(), 100);
  }, [cleanup, setupWebContainer]);

  // Setup container when files change
  useEffect(() => {
    if (!isSupported) return;
    
    // Check if this is the end of generation
    if (wasGeneratingRef.current && !isGenerating) {
      console.log("🔄 Generation completed, setting up WebContainer");
      setTimeout(() => setupWebContainer(), 1000);
    } 
    // Check if files changed (and not during generation)
    else if (!isGenerating && filesChanged() && Object.keys(files).length > 0) {
      console.log("🔄 Files changed, setting up WebContainer");
      setupWebContainer();
    }
    
    wasGeneratingRef.current = isGenerating;
  }, [files, isGenerating, filesChanged, setupWebContainer, isSupported]);

  // Cleanup on unmount
  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  // Listen for forced refresh events
  useEffect(() => {
    const handleForceRefresh = () => {
      console.log("🔄 Received force refresh event");
      handleRefresh();
    };

    window.addEventListener("summon:force-preview-refresh", handleForceRefresh);
    return () => window.removeEventListener("summon:force-preview-refresh", handleForceRefresh);
  }, [handleRefresh]);

  // Fall back to the browser-native iframe preview if WebContainer is unavailable.
  if (!isSupported) {
    console.log("WebContainer not supported, falling back to iframe preview");
    return (
      <IframePreview
        files={files}
        framework={framework}
        {...(isGenerating !== undefined ? { isGenerating } : {})}
        {...(hasDatabase !== undefined ? { hasDatabase } : {})}
      />
    );
  }

  // Show loading state
  if (loadingState !== "ready" || !serverUrl) {
    return (
      <div className="relative w-full h-full flex flex-col items-center justify-center bg-card">
        <PixelMascot size="lg" mood="working" className="mb-4" />
        
        <div className="text-center mb-4">
          <h3 className="font-medium text-foreground mb-2">
            {loadingState === "booting" && "🚀 Booting WebContainer..."}
            {loadingState === "mounting" && "📁 Mounting files..."}
            {loadingState === "installing" && "📦 Installing dependencies..."}
            {loadingState === "starting" && "🎯 Starting dev server..."}
            {loadingState === "error" && "❌ Setup failed"}
          </h3>
          
          {loadingState !== "error" && (
            <div className="w-48 h-1 bg-secondary rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-accent"
                initial={{ width: "0%" }}
                animate={{ 
                  width: loadingState === "booting" ? "25%" :
                         loadingState === "mounting" ? "50%" :
                         loadingState === "installing" ? "75%" :
                         loadingState === "starting" ? "90%" : "100%"
                }}
                transition={{ duration: 0.5 }}
              />
            </div>
          )}
        </div>
        
        {error && (
          <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-lg max-w-md text-center mb-4">
            {error}
          </div>
        )}
        
        {terminalOutput.length > 0 && (
          <div className="bg-black text-green-400 font-mono text-xs p-3 rounded-lg max-w-lg max-h-48 overflow-y-auto">
            {terminalOutput.map((output, i) => (
              <div key={i} className={output.type === 'stderr' ? 'text-red-400' : ''}>
                {output.content}
              </div>
            ))}
          </div>
        )}
        
        <button
          onClick={handleRefresh}
          className="mt-4 px-4 py-2 bg-accent text-accent-foreground rounded-lg hover:opacity-90 transition-opacity"
        >
          Retry
        </button>
        
        {isGenerating && <GeneratingOverlay />}
      </div>
    );
  }

  // Show the preview iframe
  return (
    <div className="relative w-full h-full">
      <iframe
        key={refreshKey}
        src={serverUrl}
        className="border-0 w-full h-full bg-white rounded-xl"
        title="WebContainer Preview"
        sandbox="allow-scripts allow-same-origin allow-forms allow-downloads allow-modals allow-popups"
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