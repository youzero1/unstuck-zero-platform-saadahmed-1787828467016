import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { VirtualFS } from "@/lib/virtualFS";
import { FileStreamParser } from "@/lib/fileStreamParser";
import { supabase } from "@/lib/supabaseClient";

export type Framework = "html" | "react-vite";

interface UseMultiFileBuilderOptions {
  projectId: string | null;
  isMultiFile: boolean;
  framework: Framework;
}

export function useMultiFileBuilder({
  projectId,
  isMultiFile,
  framework,
}: UseMultiFileBuilderOptions) {
  const [vfs, setVfs] = useState<VirtualFS | null>(null);
  const [activeFile, setActiveFile] = useState<string | null>(null);
  const [openTabs, setOpenTabs] = useState<string[]>([]);
  const [streamingFile, setStreamingFile] = useState<string | null>(null);
  const [tick, setTick] = useState(0); // force re-renders on VFS changes
  const vfsRef = useRef<VirtualFS | null>(null);
  
  // CRITICAL FIX: VFS lock to prevent race conditions
  const vfsLock = useRef(false);
  const withVfsLock = useCallback(async (fn: () => Promise<void>) => {
    while (vfsLock.current) {
      await new Promise(r => setTimeout(r, 50));
    }
    vfsLock.current = true;
    try {
      return await fn();
    } finally {
      vfsLock.current = false;
    }
  }, []);

  // Initialize VFS when projectId changes
  useEffect(() => {
    if (!projectId) {
      setVfs(null);
      vfsRef.current = null;
      return;
    }

    const fs = new VirtualFS(projectId);
    vfsRef.current = fs;
    setVfs(fs);

    // Subscribe to VFS changes
    const unsub = fs.subscribe(() => setTick((t) => t + 1));

    // Load files from Supabase if multi-file
    if (isMultiFile) {
      withVfsLock(async () => {
        await fs.loadFromSupabase();
        const files = Object.keys(fs.getAllFiles());
        if (files.length > 0) {
          // Open the entry point or first file
          const entryPoint =
            framework === "react-vite" ? "src/App.tsx" : "index.html";
          const defaultFile = files.includes(entryPoint) ? entryPoint : files[0]!;
          setActiveFile(defaultFile);
          setOpenTabs([defaultFile]);
        }
      });
    }

    return () => {
      unsub();
      // CRITICAL FIX: Await sync to prevent data loss, but don't block unmount
      withVfsLock(async () => {
        await fs.syncToSupabase();
      }).catch(err => console.error("Failed to sync VFS on unmount:", err));
    };
  }, [projectId, isMultiFile, framework]);

  // Migrate single-file code to VFS
  const migrateFromSingleFile = useCallback(
    async (code: string) => {
      if (!projectId) return;
      const fs = await VirtualFS.migrateFromSingleFile(projectId, code);
      vfsRef.current = fs;
      setVfs(fs);
      setActiveFile("index.html");
      setOpenTabs(["index.html"]);

      const unsub = fs.subscribe(() => setTick((t) => t + 1));
      return () => unsub();
    },
    [projectId]
  );

  // Initialize React scaffold
  const initReactScaffold = useCallback(async () => {
    if (!projectId) return;
    const fs = await VirtualFS.createReactScaffold(projectId);
    vfsRef.current = fs;
    setVfs(fs);
    setActiveFile("src/App.tsx");
    setOpenTabs(["src/App.tsx"]);

    // Mark project as multi-file in DB
    await supabase
      .from("projects")
      .update({
        is_multi_file: true,
        framework: "react-vite",
        entry_point: "src/App.tsx",
      } as any)
      .eq("id", projectId);

    const unsub = fs.subscribe(() => setTick((t) => t + 1));
    return () => unsub();
  }, [projectId]);

  // File operations
  const selectFile = useCallback(
    (path: string) => {
      setActiveFile(path);
      setOpenTabs((prev) => (prev.includes(path) ? prev : [...prev, path]));
    },
    []
  );

  const closeTab = useCallback(
    (path: string) => {
      setOpenTabs((prev) => {
        const next = prev.filter((p) => p !== path);
        if (activeFile === path) {
          setActiveFile(next.length > 0 ? next[next.length - 1]! : null);
        }
        return next;
      });
    },
    [activeFile]
  );

  const updateFileContent = useCallback(
    (content: string) => {
      if (!vfsRef.current || !activeFile) return;
      vfsRef.current.updateFile(activeFile, content);
    },
    [activeFile]
  );

  const createNewFile = useCallback(
    async (parentPath?: string) => {
      const name = prompt("File name:", "newFile.tsx");
      if (!name || !vfsRef.current) return;
      const path = parentPath ? `${parentPath}/${name}` : name;
      await vfsRef.current.createFile(path, "");
      selectFile(path);
    },
    [selectFile]
  );

  const renameFile = useCallback(
    async (path: string) => {
      const name = prompt("New name:", path.split("/").pop());
      if (!name || !vfsRef.current) return;
      const dir = path.substring(0, path.lastIndexOf("/"));
      const newPath = dir ? `${dir}/${name}` : name;
      await vfsRef.current.renameFile(path, newPath);
      setOpenTabs((prev) => prev.map((p) => (p === path ? newPath : p)));
      if (activeFile === path) setActiveFile(newPath);
    },
    [activeFile]
  );

  // Bulk-set all files (used when loading from DB or after AI build)
  // Also maintains an in-memory fallback for when VFS/projectId aren't ready yet
  const [inMemoryFiles, setInMemoryFiles] = useState<Record<string, string>>({});
  
  const setAllFiles = useCallback(
    async (rawFilesMap: Record<string, unknown>) => {
      // Guard: only ever store strings. A file object or JSON value slipping in here
      // becomes "[object Object]" downstream and makes the model rebuild from scratch.
      const filesMap: Record<string, string> = {};
      for (const [path, value] of Object.entries(rawFilesMap || {})) {
        if (typeof value === "string") filesMap[path] = value;
        else if (value && typeof value === "object" && typeof (value as any).content === "string") {
          filesMap[path] = (value as any).content;
        } else if (value != null) {
          console.warn(`⚠️ setAllFiles: dropping non-string content for ${path}`);
        }
      }
      // Always update in-memory state so preview works even without VFS
      setInMemoryFiles(filesMap);
      setTick((t) => t + 1);

      
      // CRITICAL FIX: Use lock to prevent race conditions when syncing to VFS
      await withVfsLock(async () => {
        if (projectId) {
          const fs = vfsRef.current || new VirtualFS(projectId);
          for (const [path, content] of Object.entries(filesMap)) {
            await fs.createFile(path, content);
          }
          if (!vfsRef.current) {
            vfsRef.current = fs;
            setVfs(fs);
            fs.subscribe(() => setTick((t) => t + 1));
          }
        } else {
          console.warn("⚠️ setAllFiles: no projectId yet, files stored in memory only");
        }
      });
      
      const files = Object.keys(filesMap);
      if (files.length > 0) {
        const entryPoint = framework === "react-vite" ? "src/App.tsx" : "index.html";
        const defaultFile = files.includes(entryPoint) ? entryPoint : files[0]!;
        setActiveFile(defaultFile);
        setOpenTabs(files.slice(0, 5));
      }
    },
    [projectId, framework, withVfsLock]
  );

  const deleteFile = useCallback(
    async (path: string) => {
      if (!confirm(`Delete ${path}?`) || !vfsRef.current) return;
      await vfsRef.current.deleteFile(path);
      closeTab(path);
    },
    [closeTab]
  );

  // Process streaming AI response for multi-file output
  const processStreamForMultiFile = useCallback(
    (chunk: string, parser: FileStreamParser) => {
      parser.feed(chunk);
    },
    []
  );

  const createFileStreamParser = useCallback((): FileStreamParser => {
    const existingFiles = vfsRef.current?.getFilesAsRecord() || {};

    return new FileStreamParser(
      {
        onFileStart: (path) => {
          setStreamingFile(path);
          selectFile(path);
        },
        onFileContent: (_path, _chunk) => {
          // Update VFS in real-time for streaming display
          // Already handled in onFileComplete
        },
        onFileComplete: async (path, content) => {
          if (vfsRef.current) {
            await vfsRef.current.createFile(path, content);
          }
          setStreamingFile(null);
        },
        onEditApplied: async (path) => {
          const parser = vfsRef.current;
          // The edit was applied in the parser's internal state
          // We need to get the updated content and write it to VFS
          setStreamingFile(null);
        },
      },
      existingFiles
    );
  }, [selectFile]);

  // Derived state
  const fileTree = useMemo(
    () => vfs?.getFileTree() || [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [vfs, tick]
  );

  const allFiles = useMemo(
    () => {
      const vfsFiles = vfs?.getFilesAsRecord() || {};
      // Use VFS files if available, fall back to in-memory files
      return Object.keys(vfsFiles).length > 0 ? vfsFiles : inMemoryFiles;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [vfs, tick, inMemoryFiles]
  );

  const dirtyFiles = useMemo(() => {
    if (!vfs) return new Set<string>();
    const all = vfs.getAllFiles();
    return new Set(
      Object.entries(all)
        .filter(([, f]) => f.dirty)
        .map(([p]) => p)
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vfs, tick]);

  const activeFileContent = useMemo(
    () => (activeFile && vfs ? vfs.getFile(activeFile)?.content || "" : ""),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeFile, vfs, tick]
  );

  const tabs = useMemo(
    () =>
      openTabs.map((path) => ({
        path,
        dirty: dirtyFiles.has(path),
      })),
    [openTabs, dirtyFiles]
  );

  return {
    vfs,
    fileTree,
    allFiles,
    activeFile,
    activeFileContent,
    openTabs,
    tabs,
    dirtyFiles,
    streamingFile,
    selectFile,
    closeTab,
    updateFileContent,
    createNewFile,
    renameFile,
    deleteFile,
    migrateFromSingleFile,
    setAllFiles,
    initReactScaffold,
    processStreamForMultiFile,
    createFileStreamParser,
  };
}
