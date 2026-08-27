import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { FileTreeNode } from "@/lib/virtualFS";

// Pixel-art file icons using CSS box-shadow
const px = 2;
function pixelGrid(rows: number[][], color: string): string {
  const parts: string[] = [];
  rows.forEach((row, y) => {
    row.forEach((val, x) => {
      if (val) parts.push(`${x * px}px ${y * px}px 0 0 ${color}`);
    });
  });
  return parts.join(",");
}

function PixelFileIcon({ ext, size = 14 }: { ext: string; size?: number }) {
  const colorMap: Record<string, string> = {
    tsx: "#61DAFB",
    ts: "#3178C6",
    jsx: "#61DAFB",
    js: "#F7DF1E",
    css: "#264de4",
    json: "#F97316",
    html: "#E44D26",
    md: "#FFFFFF",
  };
  const color = colorMap[ext] || "#A0A0A0";
  const scale = size / 16;

  const fileShape = [
    [0, 1, 1, 1, 1, 0, 0, 0],
    [0, 1, 0, 0, 1, 1, 0, 0],
    [0, 1, 0, 0, 0, 1, 0, 0],
    [0, 1, 0, 0, 0, 1, 0, 0],
    [0, 1, 0, 0, 0, 1, 0, 0],
    [0, 1, 0, 0, 0, 1, 0, 0],
    [0, 1, 0, 0, 0, 1, 0, 0],
    [0, 1, 1, 1, 1, 1, 0, 0],
  ];

  return (
    <span className="inline-block shrink-0" style={{ width: size, height: size, position: "relative" }}>
      <span
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: px,
          height: px,
          boxShadow: pixelGrid(fileShape, color),
          transform: `scale(${scale})`,
          transformOrigin: "top left",
        }}
      />
    </span>
  );
}

function PixelFolderIcon({ open, size = 14 }: { open: boolean; size?: number }) {
  const scale = size / 16;
  const shape = open
    ? [
        [0, 1, 1, 1, 0, 0, 0, 0],
        [1, 1, 1, 1, 1, 1, 1, 0],
        [1, 1, 1, 1, 1, 1, 1, 1],
        [0, 1, 0, 0, 0, 0, 1, 1],
        [0, 1, 0, 0, 0, 0, 1, 0],
        [0, 1, 0, 0, 0, 0, 1, 0],
        [0, 1, 1, 1, 1, 1, 1, 0],
        [0, 0, 0, 0, 0, 0, 0, 0],
      ]
    : [
        [0, 1, 1, 1, 0, 0, 0, 0],
        [1, 1, 1, 1, 1, 1, 1, 0],
        [1, 0, 0, 0, 0, 0, 1, 0],
        [1, 0, 0, 0, 0, 0, 1, 0],
        [1, 0, 0, 0, 0, 0, 1, 0],
        [1, 0, 0, 0, 0, 0, 1, 0],
        [1, 1, 1, 1, 1, 1, 1, 0],
        [0, 0, 0, 0, 0, 0, 0, 0],
      ];

  return (
    <span className="inline-block shrink-0" style={{ width: size, height: size, position: "relative" }}>
      <span
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: px,
          height: px,
          boxShadow: pixelGrid(shape, "#F97316"),
          transform: `scale(${scale})`,
          transformOrigin: "top left",
        }}
      />
    </span>
  );
}

interface ContextMenuState {
  x: number;
  y: number;
  path: string;
  type: "file" | "folder";
}

interface FileTreeProps {
  tree: FileTreeNode[];
  activeFile: string | null;
  dirtyFiles: Set<string>;
  onSelectFile: (path: string) => void;
  onNewFile: (parentPath?: string) => void;
  onRenameFile: (path: string) => void;
  onDeleteFile: (path: string) => void;
  streamingFile?: string | null;
}

function FileTreeItem({
  node,
  depth,
  activeFile,
  dirtyFiles,
  onSelectFile,
  expandedFolders,
  toggleFolder,
  onContextMenu,
  streamingFile,
}: {
  node: FileTreeNode;
  depth: number;
  activeFile: string | null;
  dirtyFiles: Set<string>;
  onSelectFile: (path: string) => void;
  expandedFolders: Set<string>;
  toggleFolder: (path: string) => void;
  onContextMenu: (e: React.MouseEvent, path: string, type: "file" | "folder") => void;
  streamingFile?: string | null;
}) {
  const isFolder = node.type === "folder";
  const isOpen = expandedFolders.has(node.path);
  const isActive = activeFile === node.path;
  const isDirty = dirtyFiles.has(node.path);
  const isStreaming = streamingFile === node.path;
  const ext = node.name.split(".").pop() || "";

  return (
    <div>
      <motion.button
        initial={{ opacity: 0, x: -8 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.15 }}
        onClick={() => (isFolder ? toggleFolder(node.path) : onSelectFile(node.path))}
        onContextMenu={(e) => onContextMenu(e, node.path, node.type)}
        className={`w-full flex items-center gap-1.5 px-2 py-1 text-xs rounded-md transition-colors group ${
          isActive
            ? "bg-accent/20 text-accent font-medium"
            : "text-muted-foreground hover:bg-secondary hover:text-foreground"
        }`}
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
      >
        {isFolder ? (
          <PixelFolderIcon open={isOpen} size={13} />
        ) : (
          <PixelFileIcon ext={ext} size={13} />
        )}
        <span className="truncate flex-1 text-left">{node.name}</span>
        {isDirty && (
          <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 shrink-0" title="Unsaved changes" />
        )}
        {isStreaming && (
          <motion.span
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1, repeat: Infinity }}
            className="w-1.5 h-1.5 rounded-full bg-accent shrink-0"
            title="Streaming..."
          />
        )}
      </motion.button>
      {isFolder && isOpen && node.children && (
        <AnimatePresence>
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            {node.children.map((child) => (
              <FileTreeItem
                key={child.path}
                node={child}
                depth={depth + 1}
                activeFile={activeFile}
                dirtyFiles={dirtyFiles}
                onSelectFile={onSelectFile}
                expandedFolders={expandedFolders}
                toggleFolder={toggleFolder}
                onContextMenu={onContextMenu}
                {...(streamingFile !== undefined ? { streamingFile } : {})}
              />
            ))}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}

export default function FileTree({
  tree,
  activeFile,
  dirtyFiles,
  onSelectFile,
  onNewFile,
  onRenameFile,
  onDeleteFile,
  streamingFile,
}: FileTreeProps) {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(
    new Set(["src", "src/components", "src/pages", "src/lib"])
  );
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);

  const toggleFolder = useCallback((path: string) => {
    setExpandedFolders((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  }, []);

  const handleContextMenu = useCallback(
    (e: React.MouseEvent, path: string, type: "file" | "folder") => {
      e.preventDefault();
      setContextMenu({ x: e.clientX, y: e.clientY, path, type });
    },
    []
  );

  const closeContextMenu = useCallback(() => setContextMenu(null), []);

  return (
    <div
      className="h-full flex flex-col bg-background border-r border-border"
      onClick={closeContextMenu}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-border shrink-0">
        <span className="font-pixel text-[11px] font-bold text-foreground uppercase tracking-wider">
          Files
        </span>
        <button
          onClick={() => onNewFile()}
          className="text-muted-foreground hover:text-accent transition-colors"
          title="New file"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      </div>

      {/* Tree */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden py-1 scrollbar-hide">
        {tree.length === 0 ? (
          <div className="px-3 py-4 text-xs text-muted-foreground/50 text-center">
            No files yet
          </div>
        ) : (
          tree.map((node) => (
            <FileTreeItem
              key={node.path}
              node={node}
              depth={0}
              activeFile={activeFile}
              dirtyFiles={dirtyFiles}
              onSelectFile={onSelectFile}
              expandedFolders={expandedFolders}
              toggleFolder={toggleFolder}
              onContextMenu={handleContextMenu}
              {...(streamingFile !== undefined ? { streamingFile } : {})}
            />
          ))
        )}
      </div>

      {/* Context Menu */}
      <AnimatePresence>
        {contextMenu && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.1 }}
            className="fixed z-50 bg-card border border-border rounded-lg shadow-xl py-1 min-w-[140px]"
            style={{ left: contextMenu.x, top: contextMenu.y }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => {
                onNewFile(contextMenu.type === "folder" ? contextMenu.path : undefined);
                closeContextMenu();
              }}
              className="w-full px-3 py-1.5 text-xs text-left hover:bg-secondary transition-colors"
            >
              New File
            </button>
            <button
              onClick={() => {
                onRenameFile(contextMenu.path);
                closeContextMenu();
              }}
              className="w-full px-3 py-1.5 text-xs text-left hover:bg-secondary transition-colors"
            >
              Rename
            </button>
            <div className="h-px bg-border my-1" />
            <button
              onClick={() => {
                onDeleteFile(contextMenu.path);
                closeContextMenu();
              }}
              className="w-full px-3 py-1.5 text-xs text-left text-red-400 hover:bg-red-500/10 transition-colors"
            >
              Delete
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
