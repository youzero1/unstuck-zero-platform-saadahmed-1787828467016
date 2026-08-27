import { supabase } from "@/lib/supabaseClient";

export interface VirtualFile {
  content: string;
  hash: string;
  dirty: boolean;
  lastSynced: number;
  description?: string;
}

export interface FileTreeNode {
  name: string;
  path: string;
  type: "file" | "folder";
  children?: FileTreeNode[];
}

export class VirtualFS {
  private files: Record<string, VirtualFile> = {};
  private projectId: string;
  private syncTimeout: ReturnType<typeof setTimeout> | null = null;
  private listeners: Set<() => void> = new Set();

  constructor(projectId: string) {
    this.projectId = projectId;
    this.loadFromLocalStorage();
  }

  subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }

  private cacheKey() {
    return `summon_vfs_${this.projectId}`;
  }

  private loadFromLocalStorage() {
    try {
      const cached = localStorage.getItem(this.cacheKey());
      if (cached) this.files = JSON.parse(cached);
    } catch {}
  }

  private saveToLocalStorage() {
    try {
      localStorage.setItem(this.cacheKey(), JSON.stringify(this.files));
    } catch {}
  }

  private scheduleSyncToSupabase() {
    if (this.syncTimeout) clearTimeout(this.syncTimeout);
    this.syncTimeout = setTimeout(() => this.syncToSupabase(), 2000);
  }

  async syncToSupabase() {
    const dirtyFiles = Object.entries(this.files).filter(([, f]) => f.dirty);
    if (dirtyFiles.length === 0) return;

    for (const [path, file] of dirtyFiles) {
      const { error } = await supabase
        .from("project_files" as any)
        .upsert(
          {
            project_id: this.projectId,
            path,
            content: file.content,
            content_hash: file.hash,
            description: file.description || null,
          } as any,
          { onConflict: "project_id,path" }
        );
      if (!error) {
        file.dirty = false;
        file.lastSynced = Date.now();
      }
    }
    this.saveToLocalStorage();
  }

  async loadFromSupabase() {
    const { data, error } = await supabase
      .from("project_files" as any)
      .select("path, content, content_hash, description")
      .eq("project_id", this.projectId);

    if (error || !data) return;

    for (const row of data as any[]) {
      this.files[row.path] = {
        content: row.content,
        hash: row.content_hash || "",
        dirty: false,
        lastSynced: Date.now(),
        description: row.description,
      };
    }
    this.saveToLocalStorage();
    this.notify();
  }

  static async hashContent(content: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(content);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  async createFile(path: string, content: string, description?: string) {
    const hash = await VirtualFS.hashContent(content);
    this.files[path] = {
      content,
      hash,
      dirty: true,
      lastSynced: 0,
      ...(description !== undefined ? { description } : {}),
    };
    this.saveToLocalStorage();
    this.scheduleSyncToSupabase();
    this.notify();
  }

  async updateFile(path: string, content: string) {
    const existing = this.files[path];
    const hash = await VirtualFS.hashContent(content);
    if (existing && existing.hash === hash) return; // no change
    this.files[path] = {
      content,
      hash,
      dirty: true,
      lastSynced: existing?.lastSynced || 0,
      ...(existing?.description !== undefined ? { description: existing.description } : {}),
    };
    this.saveToLocalStorage();
    this.scheduleSyncToSupabase();
    this.notify();
  }

  async deleteFile(path: string) {
    delete this.files[path];
    this.saveToLocalStorage();
    // Delete from Supabase immediately
    await supabase
      .from("project_files" as any)
      .delete()
      .eq("project_id", this.projectId)
      .eq("path", path);
    this.notify();
  }

  async renameFile(oldPath: string, newPath: string) {
    const file = this.files[oldPath];
    if (!file) return;
    this.files[newPath] = { ...file, dirty: true };
    delete this.files[oldPath];
    this.saveToLocalStorage();
    // Delete old from Supabase, new will be synced
    await supabase
      .from("project_files" as any)
      .delete()
      .eq("project_id", this.projectId)
      .eq("path", oldPath);
    this.scheduleSyncToSupabase();
    this.notify();
  }

  getFile(path: string): VirtualFile | undefined {
    return this.files[path];
  }

  getAllFiles(): Record<string, VirtualFile> {
    return { ...this.files };
  }

  getFilesAsRecord(): Record<string, string> {
    const result: Record<string, string> = {};
    for (const [path, file] of Object.entries(this.files)) {
      result[path] = file.content;
    }
    return result;
  }

  getFileTree(): FileTreeNode[] {
    const root: FileTreeNode[] = [];
    const paths = Object.keys(this.files).sort();

    for (const path of paths) {
      const parts = path.split("/");
      let current = root;

      for (let i = 0; i < parts.length; i++) {
        const name = parts[i];
        const fullPath = parts.slice(0, i + 1).join("/");
        const isFile = i === parts.length - 1;

        let existing = current.find((n) => n.name === name);
        if (!existing) {
          const node: FileTreeNode = {
            name: name!,
            path: fullPath,
            type: isFile ? "file" : "folder",
            ...(isFile ? {} : { children: [] }),
          };
          current.push(node);
          existing = node;
        }
        if (!isFile) {
          current = existing.children!;
        }
      }
    }
    return root;
  }

  // Import graph: scan files for import statements
  getImportGraph(): Record<string, string[]> {
    const graph: Record<string, string[]> = {};
    const importRegex = /import\s+.*?from\s+['"](\.[^'"]+)['"]/g;

    for (const [path, file] of Object.entries(this.files)) {
      const imports: string[] = [];
      let match;
      while ((match = importRegex.exec(file.content)) !== null) {
        const importPath = this.resolveImportPath(path, match[1]!);
        if (importPath && this.files[importPath]) {
          imports.push(importPath);
        }
      }
      importRegex.lastIndex = 0;
      graph[path] = imports;
    }
    return graph;
  }

  // Resolve relative import to absolute path
  private resolveImportPath(fromPath: string, importSpecifier: string): string | null {
    const dir = fromPath.substring(0, fromPath.lastIndexOf("/"));
    let resolved = dir ? `${dir}/${importSpecifier}` : importSpecifier;
    // Normalize ../ and ./
    const parts = resolved.split("/");
    const normalized: string[] = [];
    for (const p of parts) {
      if (p === ".") continue;
      if (p === "..") { normalized.pop(); continue; }
      normalized.push(p);
    }
    resolved = normalized.join("/");

    // Try with extensions
    const extensions = ["", ".tsx", ".ts", ".jsx", ".js", "/index.tsx", "/index.ts"];
    for (const ext of extensions) {
      if (this.files[resolved + ext]) return resolved + ext;
    }
    return null;
  }

  // Get related files: imports + importers of the given file
  getRelatedFiles(activePath: string): string[] {
    const graph = this.getImportGraph();
    const related = new Set<string>();

    // Direct imports
    const imports = graph[activePath] || [];
    imports.forEach((p) => related.add(p));

    // Files that import the active file
    for (const [path, deps] of Object.entries(graph)) {
      if (deps.includes(activePath)) related.add(path);
    }

    related.delete(activePath);
    return Array.from(related);
  }

  // Build context for AI: manifest + active file + related files
  buildContext(activePath: string): string {
    const allFiles = this.getAllFiles();
    const parts: string[] = ["## Project Files"];

    for (const [path, file] of Object.entries(allFiles)) {
      const desc = file.description ? ` (${file.description})` : "";
      const active = path === activePath ? " [ACTIVE]" : "";
      parts.push(`- ${path}${desc}${active}`);
    }

    // Send ALL file content (max quality, no truncation per Wa'il's directive)
    parts.push("");
    for (const [path, file] of Object.entries(allFiles)) {
      const ext = path.split(".").pop() || "txt";
      parts.push(`## ${path}`);
      parts.push("```" + ext);
      parts.push(file.content);
      parts.push("```");
      parts.push("");
    }

    return parts.join("\n");
  }

  hasDirtyFiles(): boolean {
    return Object.values(this.files).some((f) => f.dirty);
  }

  isDirty(path: string): boolean {
    return this.files[path]?.dirty || false;
  }

  fileCount(): number {
    return Object.keys(this.files).length;
  }

  // Migrate a single-file HTML project into VFS
  static async migrateFromSingleFile(
    projectId: string,
    code: string
  ): Promise<VirtualFS> {
    const vfs = new VirtualFS(projectId);
    await vfs.createFile("index.html", code, "Main HTML file");
    return vfs;
  }

  // Initialize a new React+Vite project scaffold
  static async createReactScaffold(projectId: string): Promise<VirtualFS> {
    const vfs = new VirtualFS(projectId);

    await vfs.createFile(
      "package.json",
      JSON.stringify(
        {
          name: "summon-app",
          private: true,
          version: "0.0.0",
          type: "module",
          dependencies: {
            react: "^18.3.1",
            "react-dom": "^18.3.1",
          },
          devDependencies: {
            "@types/react": "^18.3.0",
            "@types/react-dom": "^18.3.0",
            "@vitejs/plugin-react": "^4.3.0",
            typescript: "^5.5.0",
            vite: "^5.4.0",
          },
        },
        null,
        2
      ),
      "Project dependencies and metadata"
    );

    await vfs.createFile(
      "index.html",
      `<!DOCTYPE html>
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
</html>`,
      "HTML entry point"
    );

    await vfs.createFile(
      "src/main.tsx",
      `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);`,
      "React entry point"
    );

    await vfs.createFile(
      "src/App.tsx",
      `export default function App() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <h1 className="text-4xl font-bold text-gray-900">Hello SUMMON</h1>
    </div>
  );
}`,
      "Main app component"
    );

    await vfs.createFile(
      "src/index.css",
      `@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  margin: 0;
  font-family: 'Inter', system-ui, sans-serif;
}`,
      "Global styles with Tailwind"
    );

    await vfs.createFile(
      "tsconfig.json",
      JSON.stringify(
        {
          compilerOptions: {
            target: "ES2020",
            useDefineForClassFields: true,
            lib: ["ES2020", "DOM", "DOM.Iterable"],
            module: "ESNext",
            skipLibCheck: true,
            moduleResolution: "bundler",
            allowImportingTsExtensions: true,
            resolveJsonModule: true,
            isolatedModules: true,
            noEmit: true,
            jsx: "react-jsx",
            strict: true,
            noUnusedLocals: false,
            noUnusedParameters: false,
            noFallthroughCasesInSwitch: true,
            baseUrl: ".",
            paths: { "@/*": ["src/*"] },
          },
          include: ["src"],
        },
        null,
        2
      ),
      "TypeScript configuration"
    );

    return vfs;
  }
}
