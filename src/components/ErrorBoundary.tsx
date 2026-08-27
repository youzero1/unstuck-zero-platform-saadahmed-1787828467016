import { AlertTriangle } from "lucide-react";

export default function ErrorFallback({ error, resetErrorBoundary }: { error?: Error; resetErrorBoundary?: () => void }) {
  const isReactImportError = error?.message?.includes('useEffect is not defined') || 
                            error?.message?.includes('not defined') ||
                            error?.name === 'ReferenceError';

  const handleReload = () => {
    if (isReactImportError) {
      // Clear all caches and force reload for React import issues
      if ('caches' in window) {
        caches.keys().then(keys => {
          keys.forEach(k => caches.delete(k));
          localStorage.removeItem('summon_build_version');
          globalThis.location.reload();
        });
      } else {
        localStorage.removeItem('summon_build_version');
        globalThis.location.reload();
      }
    } else {
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="text-center max-w-md space-y-6">
        <div className="flex justify-center">
          <AlertTriangle className="w-12 h-12 text-accent" />
        </div>
        <h1 className="font-pixel text-2xl text-foreground">
          {isReactImportError ? 'Loading Issue Detected' : 'Something went wrong'}
        </h1>
        <p className="text-muted-foreground text-sm">
          {isReactImportError 
            ? 'Summon detected a cache issue. Clearing browser cache and reloading should fix this.'
            : 'Summon is confused. An unexpected error occurred, but don\'t worry, your work is safe.'
          }
        </p>
        {error && (
          <details className="text-left text-xs bg-secondary p-3 rounded-lg">
            <summary className="cursor-pointer font-semibold">Error Details</summary>
            <pre className="mt-2 overflow-auto">{error.message}</pre>
          </details>
        )}
        <div className="flex gap-3 justify-center">
          <button
            onClick={handleReload}
            className="px-4 py-2 bg-accent text-accent-foreground rounded-lg font-pixel text-sm hover:opacity-90 transition-opacity"
          >
            {isReactImportError ? 'Clear Cache & Reload' : 'Try Again'}
          </button>
          <a
            href="https://github.com/StuckInTheSand/summon-platform/issues"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 border border-border text-foreground rounded-lg text-sm hover:bg-secondary transition-colors"
          >
            Report Issue
          </a>
        </div>
      </div>
    </div>
  );
}
