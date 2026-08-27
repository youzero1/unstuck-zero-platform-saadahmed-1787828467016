import { useRef, useEffect, useCallback } from "react";
import { EditorView, basicSetup } from "codemirror";
import { javascript } from "@codemirror/lang-javascript";
import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { json } from "@codemirror/lang-json";
import { oneDark } from "@codemirror/theme-one-dark";
import { EditorState, type Extension } from "@codemirror/state";

function getLang(path: string): Extension {
  const ext = path.split(".").pop()?.toLowerCase() || "";
  switch (ext) {
    case "tsx": case "jsx": return javascript({ jsx: true, typescript: ext === "tsx" });
    case "ts": return javascript({ typescript: true });
    case "js": return javascript();
    case "css": return css();
    case "json": return json();
    default: return html();
  }
}

interface Props {
  code: string;
  filePath: string;
  onChange: (code: string) => void;
  readOnly?: boolean;
  className?: string;
}

export default function SharedCodeEditor({ code, filePath, onChange, readOnly = false, className = "" }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const isExternalUpdate = useRef(false);

  onChangeRef.current = onChange;

  // Create editor
  useEffect(() => {
    if (!containerRef.current) return;

    const extensions: Extension[] = [
      basicSetup,
      getLang(filePath),
      oneDark,
      EditorView.theme({
        "&": { height: "100%", fontSize: "13px", background: "transparent" },
        ".cm-scroller": { overflow: "auto", fontFamily: "'JetBrains Mono', 'Fira Code', monospace" },
        ".cm-gutters": { background: "transparent", border: "none" },
        ".cm-activeLineGutter": { background: "rgba(249, 115, 22, 0.08)" },
        ".cm-activeLine": { background: "rgba(249, 115, 22, 0.05)" },
      }),
    ];

    if (readOnly) {
      extensions.push(EditorState.readOnly.of(true));
      extensions.push(EditorView.editable.of(false));
    } else {
      extensions.push(
        EditorView.updateListener.of((update) => {
          if (update.docChanged && !isExternalUpdate.current) {
            clearTimeout(debounceRef.current);
            debounceRef.current = setTimeout(() => {
              onChangeRef.current(update.state.doc.toString());
            }, 150);
          }
        })
      );
    }

    const state = EditorState.create({ doc: code, extensions });
    const view = new EditorView({ state, parent: containerRef.current });
    viewRef.current = view;

    return () => {
      clearTimeout(debounceRef.current);
      view.destroy();
      viewRef.current = null;
    };
  }, [filePath, readOnly]); // Recreate when file changes

  // Sync external code changes
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const currentDoc = view.state.doc.toString();
    if (currentDoc !== code) {
      isExternalUpdate.current = true;
      view.dispatch({
        changes: { from: 0, to: currentDoc.length, insert: code },
      });
      isExternalUpdate.current = false;
    }
  }, [code]);

  return (
    <div ref={containerRef} className={`h-full w-full overflow-hidden ${className}`} />
  );
}
