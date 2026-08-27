import { useEffect, useState } from "react";
import { RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/contexts/AuthContext";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

interface Draft {
  key: string;
  files: Record<string, string>;
  at: number;
}

function readDrafts(): Draft[] {
  const out: Draft[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith("summon_autosave_")) continue;
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      const files = parsed?.files;
      if (files && typeof files === "object" && Object.keys(files).length > 0) {
        out.push({ key, files, at: parsed.at || 0 });
      }
    }
  } catch {
    // ignore unreadable storage
  }
  return out.sort((a, b) => b.at - a.at);
}

/**
 * Builder work is cached locally as it is generated. If a project never made it
 * to the database, this offers a one-click restore instead of losing the build.
 */
export default function RecoverDrafts() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setDrafts(readDrafts());
  }, []);

  if (!user || drafts.length === 0) return null;

  const restore = async () => {
    setBusy(true);
    let restored = 0;
    try {
      for (const draft of drafts) {
        const { data: project, error } = await supabase
          .from("projects")
          .insert({
            owner_id: user.id,
            name: `Recovered build ${new Date(draft.at || Date.now()).toLocaleDateString()}`,
            description: "Restored from local autosave",
            status: "active",
            is_multi_file: true,
            framework: "react-vite",
            entry_point: "src/App.tsx",
          } as any)
          .select("id")
          .single();
        if (error || !project) continue;

        const rows = Object.entries(draft.files).map(([path, content]) => ({
          project_id: (project as any).id,
          path,
          content,
        }));
        await supabase.from("project_files" as any).upsert(rows as any, { onConflict: "project_id,path" });
        localStorage.removeItem(draft.key);
        restored++;
      }
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      setDrafts(readDrafts());
      toast[restored ? "success" : "error"](
        restored ? `Restored ${restored} build${restored > 1 ? "s" : ""}` : "Could not restore your local builds"
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mb-6 rounded-xl border border-accent/40 bg-accent/5 p-4 flex flex-col sm:flex-row sm:items-center gap-3">
      <RotateCcw className="w-4 h-4 text-accent shrink-0" />
      <div className="flex-1">
        <p className="font-pixel text-sm text-foreground">
          {drafts.length} unsaved build{drafts.length > 1 ? "s" : ""} found on this device
        </p>
        <p className="text-xs text-muted-foreground">
          These were generated before your account had project storage. Restore them to your workshop.
        </p>
      </div>
      <div className="flex gap-2">
        <Button size="sm" onClick={restore} disabled={busy} className="rounded-full bg-accent text-accent-foreground hover:opacity-90">
          {busy ? "Restoring…" : "Restore"}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setDrafts([])} aria-label="Dismiss">
          <X className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
