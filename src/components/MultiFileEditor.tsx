import { useRef, useEffect, useCallback, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { EditorView, basicSetup } from "codemirror";
import { html } from "@codemirror/lang-html";
import { javascript } from "@codemirror/lang-javascript";
import { css } from "@codemirror/lang-css";
import { json } from "@codemirror/lang-json";
import { oneDark } from "@codemirror/theme-one-dark";
import { EditorState } from "@codemirror/state";
import type { Extension } from "@codemirror/state";

interface Tab {
  path: string;
  dirty: boolean;
}

interface MultiFileEditorProps {
  tabs: Tab[];
  activeTab: string | null;
  fileContent: string;
  onSelectTab: (path: string) => void;
  onCloseTab: (path: string) => void;
  onChange: (content: string) => void;
  className?: string;
}

function getLanguageExtension(path: string): Extension {
  const ext = path.split(".").pop()?.toLowerCase() || "";
  switch (ext) {
    case "tsx":
    case "jsx":
      return javascript({ jsx: true, typescript: ext === "tsx" });
    case "ts":
      return javascript({ typescript: true });
    case "js":
      return javascript();
    case "css":
      return css();
    case "json":
      return json();
    case "html":
      return html();
    default:
      return html();
  }
}

function TabLabel({ path }: { path: string }) {
  const name = path.split("/").pop() || path;
  const ext = name.split(".").pop() || "";
  const colorMap: Record<string, string> = {
    tsx: "text-[#61DAFB]",
    ts: "text-[#3178C6]",
    jsx: "text-[#61DAFB]",
    js: "text-[#F7DF1E]",
    css: "text-[#264de4]",
    json: "text-accent",
    html: "text-[#E44D26]",
  };
  return (
    <span className="flex items-center gap-1">
      <span className={`text-[10px] ${colorMap[ext] || "text-muted-foreground"}`}>
        {ext.toUpperCase()}
      </span>
      <span className="truncate">{name}</span>
    </span>
  );
}

export default function MultiFileEditor({
  tabs,
  activeTab,
  fileContent,
  onSelectTab,
  onCloseTab,
  onChange,
  className = "",
}: MultiFileEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const activeTabRef = useRef(activeTab);
  const tabBarRef = useRef<HTMLDivElement>(null);

  onChangeRef.current = onChange;
  activeTabRef.current = activeTab;

  const debouncedOnChange = useCallback((code: string) => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => onChangeRef.current(code), 300);
  }, []);

  // Create/recreate editor when active tab changes
  useEffect(() => {
    if (!containerRef.current || !activeTab) return;

    // Destroy previous
    if (viewRef.current) {
      viewRef.current.destroy();
      viewRef.current = null;
    }

    const lang = getLanguageExtension(activeTab);
    const state = EditorState.create({
      doc: fileContent,
      extensions: [
        basicSetup,
        lang,
        oneDark,
        EditorView.theme({
          "&": { height: "100%", fontSize: "13px" },
          ".cm-scroller": { overflow: "auto" },
          ".cm-gutters": { borderRight: "1px solid var(--border, #333)" },
        }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            debouncedOnChange(update.state.doc.toString());
          }
        }),
      ],
    });

    const view = new EditorView({ state, parent: containerRef.current });
    viewRef.current = view;

    return () => {
      clearTimeout(debounceRef.current);
      view.destroy();
      viewRef.current = null;
    };
  }, [activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

  // Sync external content changes (from AI streaming)
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (fileContent !== current) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: fileContent },
      });
    }
  }, [fileContent]);

  if (!activeTab) {
    return (
      <div className={`flex items-center justify-center h-full bg-background text-muted-foreground text-sm ${className}`}>
        Select a file to edit
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-full overflow-hidden ${className}`}>
      {/* Tab bar */}
      <div
        ref={tabBarRef}
        className="flex items-center bg-card border-b border-border shrink-0 overflow-x-auto scrollbar-hide"
      >
        <AnimatePresence initial={false}>
          {tabs.map((tab) => (
            <motion.button
              key={tab.path}
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: "auto" }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.15 }}
              onClick={() => onSelectTab(tab.path)}
              className={`flex items-center gap-1 px-3 py-1.5 text-xs border-r border-border whitespace-nowrap transition-colors shrink-0 group ${
                activeTab === tab.path
                  ? "bg-background text-foreground border-b-2 border-b-accent"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary"
              }`}
            >
              <TabLabel path={tab.path} />
              {tab.dirty && (
                <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 shrink-0" />
              )}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onCloseTab(tab.path);
                }}
                className="ml-1 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-foreground transition-opacity"
              >
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </motion.button>
          ))}
        </AnimatePresence>
      </div>

      {/* Editor */}
      <div
        ref={containerRef}
        className="flex-1 overflow-hidden"
      />
    </div>
  );
}
