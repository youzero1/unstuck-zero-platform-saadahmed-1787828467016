import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export type SaveStatus = "idle" | "saving" | "saved" | "error";

interface Options {
  projectId: string | null;
  files: Record<string, string>;
  enabled?: boolean;
  delay?: number;
}

/**
 * Auto-saves builder files to project_files (plus a localStorage backup)
 * so work is never lost when the tab closes or the user navigates away.
 */
export function useAutoSave({ projectId, files, enabled = true, delay = 1500 }: Options) {
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const savedSnapshot = useRef<string>("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = useRef<Record<string, string> | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const paths = Object.keys(files || {});
    if (paths.length === 0) return;

    const snapshot = JSON.stringify(files);
    if (snapshot === savedSnapshot.current) return;

    // Always keep an immediate local backup, even without a project id
    try {
      localStorage.setItem(
        `summon_autosave_${projectId ?? "draft"}`,
        JSON.stringify({ files, at: Date.now() })
      );
    } catch {}

    if (!projectId) return;

    pending.current = files;
    setStatus("saving");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      const toSave = pending.current;
      if (!toSave) return;
      try {
        const rows = Object.entries(toSave).map(([path, content]) => ({
          project_id: projectId,
          path,
          content,
        }));
        const { error } = await supabase
          .from("project_files" as any)
          .upsert(rows as any, { onConflict: "project_id,path" });
        if (error) throw error;
        savedSnapshot.current = JSON.stringify(toSave);
        setLastSavedAt(Date.now());
        setStatus("saved");
      } catch (err) {
        console.error("Auto-save failed", err);
        setStatus("error");
      }
    }, delay);

    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [files, projectId, enabled, delay]);

  // Flush a local backup when the tab is hidden or closed
  useEffect(() => {
    const flush = () => {
      try {
        if (pending.current) {
          localStorage.setItem(
            `summon_autosave_${projectId ?? "draft"}`,
            JSON.stringify({ files: pending.current, at: Date.now() })
          );
        }
      } catch {}
    };
    window.addEventListener("beforeunload", flush);
    document.addEventListener("visibilitychange", flush);
    return () => {
      window.removeEventListener("beforeunload", flush);
      document.removeEventListener("visibilitychange", flush);
    };
  }, [projectId]);

  return { status, lastSavedAt };
}
