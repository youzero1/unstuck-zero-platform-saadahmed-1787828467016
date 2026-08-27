import { buildPreviewHTML } from "./src/components/IframePreview";

const files: Record<string, string> = {
  "package.json": JSON.stringify({
    name: "test-app",
    private: true,
    version: "0.0.0",
    type: "module",
    scripts: { dev: "vite", build: "vite build" },
    dependencies: { react: "^18.0.0", "react-dom": "^18.0.0", "lucide-react": "^0.462.0" },
    devDependencies: { vite: "^5.0.0", "@vitejs/plugin-react": "^4.0.0", typescript: "^5.0.0", tailwindcss: "^3.4.0" },
  }),
  "index.html": `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>Test</title></head>
<body><div id="root"></div><script type="module" src="/src/main.tsx"><\/script></body>
</html>`,
  "src/main.tsx": `import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);`,
  "src/App.tsx": `import React, { useState } from 'react';
import { Heart } from 'lucide-react';

export default function App() {
  const [count, setCount] = useState(0);
  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center gap-6 p-8">
      <h1 className="text-4xl font-bold">SUMMON Preview Test</h1>
      <p className="text-gray-400">If you can see this, the bundler works.</p>
      <button onClick={() => setCount(c => c + 1)} className="px-6 py-3 bg-orange-500 rounded-xl flex items-center gap-2">
        <Heart className="w-5 h-5" /> Likes: {count}
      </button>
    </div>
  );
}`,
  "src/index.css": `@tailwind base;
@tailwind components;
@tailwind utilities;`,
};

const html = buildPreviewHTML(files, false);
await Bun.write("/tmp/preview-test.html", html);
console.log("Preview HTML written to /tmp/preview-test.html");
console.log("Size:", html.length, "bytes");
