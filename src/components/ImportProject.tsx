import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useNavigate } from "@/lib/router-compat";
import { PixelNote, PixelStore, PixelLightning, PixelClipboard } from "./PixelIcons";
import { PlatformRow } from "./PlatformLogos";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabaseClient";

type Tab = "github" | "url" | "paste" | "zip";

const tabs: { value: Tab; label: string }[] = [
  { value: "github", label: "GitHub" },
  { value: "url", label: "URL" },
  { value: "paste", label: "Paste Code" },
  { value: "zip", label: "Zip Upload" },
];

interface Props {
  onClose: () => void;
}

export default function ImportProject({ onClose }: Props) {
  const [tab, setTab] = useState<Tab>("github");
  const [loading, setLoading] = useState(false);
  const [githubUrl, setGithubUrl] = useState("");
  const [importUrl, setImportUrl] = useState("");
  const [pasteCode, setPasteCode] = useState("");
  const navigate = useNavigate();
  const { user } = useAuth();

  const createProject = async (name: string, code: string) => {
    if (!user) {
      toast.error("You must be signed in");
      return;
    }
    const preview_url = `data:text/html;base64,${btoa(unescape(encodeURIComponent(code)))}`;
    const { data, error } = await supabase
      .from("projects")
      .insert({
        owner_id: user.id,
        name,
        description: "Imported project",
        status: "active",
        tech_stack: ["HTML", "CSS", "JavaScript"],
        preview_url,
      })
      .select("id")
      .single();
    if (error) throw error;
    return data.id;
  };

  const handleGitHub = async () => {
    setLoading(true);
    try {
      const match = githubUrl.match(/github\.com\/([^/]+)\/([^/\s]+)/);
      if (!match) throw new Error("Invalid GitHub URL");
      const [, owner, repo] = match;
      const repoName = repo!.replace(/\.git$/, "");

      const paths = [
        `${owner}/${repoName}/main/index.html`,
        `${owner}/${repoName}/master/index.html`,
        `${owner}/${repoName}/main/dist/index.html`,
      ];

      let code = "";
      for (const p of paths) {
        try {
          const res = await fetch(`https://raw.githubusercontent.com/${p}`);
          if (res.ok) {
            code = await res.text();
            break;
          }
        } catch {}
      }

      if (!code) throw new Error("Could not find index.html in the repository");

      const id = await createProject(repoName, code);
      toast.success("Project imported! You can now edit it or summon a dev.");
      onClose();
      navigate(`/builder?project=${id}`);
    } catch (err: any) {
      toast.error(err.message || "Import failed");
    } finally {
      setLoading(false);
    }
  };

  const handleUrl = async () => {
    setLoading(true);
    try {
      if (!importUrl.startsWith("http")) throw new Error("Enter a valid URL");
      let code = "";
      try {
        const res = await fetch(importUrl);
        if (res.ok) code = await res.text();
      } catch {}

      if (!code) {
        // Fallback: iframe wrapper
        code = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Imported from URL</title>
<style>*{margin:0;padding:0}iframe{width:100vw;height:100vh;border:none}</style>
</head><body>
<iframe src="${importUrl}" allow="*"></iframe>
<!-- Note: Full import requires pasting the source code directly -->
</body></html>`;
      }

      const name = new URL(importUrl).hostname.replace("www.", "");
      const id = await createProject(name, code);
      toast.success("Project imported! You can now edit it or summon a dev.");
      onClose();
      navigate(`/builder?project=${id}`);
    } catch (err: any) {
      toast.error(err.message || "Import failed");
    } finally {
      setLoading(false);
    }
  };

  const handlePaste = async () => {
    setLoading(true);
    try {
      if (!pasteCode.trim()) throw new Error("Paste some code first");
      const id = await createProject("Imported Project", pasteCode);
      toast.success("Project imported! You can now edit it or summon a dev.");
      onClose();
      navigate(`/builder?project=${id}`);
    } catch (err: any) {
      toast.error(err.message || "Import failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/30 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        className="editorial-card w-full max-w-lg md:mx-4 rounded-t-2xl md:rounded-2xl relative overflow-hidden"
      >
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-3 right-3 h-8 w-8 z-10"
          onClick={onClose}
        >
          <X className="w-4 h-4" />
        </Button>

        <div className="p-6">
          <div className="flex items-center gap-3 mb-3">
            <PixelClipboard size={20} />
            <div>
              <h3 className="font-pixel text-lg font-bold text-foreground">Import Project</h3>
              <p className="text-muted-foreground text-xs">Built somewhere else? Bring it here.</p>
            </div>
          </div>
          <div className="mb-5">
            <PlatformRow />
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mb-5 p-1 rounded-xl bg-secondary/50">
            {tabs.map((t) => (
              <button
                key={t.value}
                onClick={() => setTab(t.value)}
                className={`flex-1 text-xs font-medium py-2 px-2 rounded-lg transition-all ${
                  tab === t.value
                    ? "bg-accent text-accent-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {/* GitHub */}
            {tab === "github" && (
              <motion.div
                key="github"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-3"
              >
                <label className="text-sm font-medium text-foreground">GitHub Repository URL</label>
                <input
                  type="text"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/user/repo"
                  className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-hidden focus:ring-2 focus:ring-accent/50"
                />
                <p className="text-[11px] text-muted-foreground">
                  We'll fetch index.html from the repo's main branch.
                </p>
                <Button
                  onClick={handleGitHub}
                  disabled={!githubUrl.trim() || loading}
                  className="w-full rounded-full bg-accent text-accent-foreground hover:opacity-90"
                >
                  {loading ? "Importing..." : <><PixelLightning size={12} /> Import from GitHub</>}
                </Button>
              </motion.div>
            )}

            {/* URL */}
            {tab === "url" && (
              <motion.div
                key="url"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-3"
              >
                <label className="text-sm font-medium text-foreground">Website URL</label>
                <input
                  type="text"
                  value={importUrl}
                  onChange={(e) => setImportUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-hidden focus:ring-2 focus:ring-accent/50"
                />
                <p className="text-[11px] text-muted-foreground">
                  If direct fetch is blocked by CORS, we'll create an iframe wrapper.
                </p>
                <Button
                  onClick={handleUrl}
                  disabled={!importUrl.trim() || loading}
                  className="w-full rounded-full bg-accent text-accent-foreground hover:opacity-90"
                >
                  {loading ? "Importing..." : <><PixelLightning size={12} /> Import from URL</>}
                </Button>
              </motion.div>
            )}

            {/* Paste */}
            {tab === "paste" && (
              <motion.div
                key="paste"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-3"
              >
                <label className="text-sm font-medium text-foreground">Paste HTML / CSS / JS</label>
                <textarea
                  value={pasteCode}
                  onChange={(e) => setPasteCode(e.target.value)}
                  placeholder="<!DOCTYPE html>&#10;<html>&#10;  ..."
                  className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-hidden focus:ring-2 focus:ring-accent/50 min-h-[180px] resize-none font-mono text-xs"
                />
                <Button
                  onClick={handlePaste}
                  disabled={!pasteCode.trim() || loading}
                  className="w-full rounded-full bg-accent text-accent-foreground hover:opacity-90"
                >
                  {loading ? "Importing..." : <><PixelLightning size={12} /> Import Code</>}
                </Button>
              </motion.div>
            )}

            {/* Zip */}
            {tab === "zip" && (
              <motion.div
                key="zip"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-3"
              >
                <div className="border-2 border-dashed border-border rounded-xl p-10 text-center">
                  <PixelNote size={32} className="mx-auto mb-3" />
                  <p className="text-sm font-medium text-foreground mb-1">Zip Upload</p>
                  <p className="text-xs text-muted-foreground">
                    Coming soon, drop a .zip with your project files
                  </p>
                </div>
                <Button
                  disabled
                  className="w-full rounded-full opacity-50"
                >
                  Coming Soon
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
