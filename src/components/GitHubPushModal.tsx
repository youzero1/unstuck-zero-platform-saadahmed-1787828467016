import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Github, Lock, Globe, Check, ExternalLink, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/lib/supabaseClient";
import { githubPush } from "@/lib/githubPush.functions";
import { toast } from "sonner";

interface GitHubPushModalProps {
  open: boolean;
  onClose: () => void;
  files: Record<string, string>;
  projectName: string;
}

export default function GitHubPushModal({ open, onClose, files, projectName }: GitHubPushModalProps) {
  const [step, setStep] = useState<"choose" | "new" | "existing" | "pushing" | "done">("choose");
  const [repoName, setRepoName] = useState(projectName.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-"));
  const [isPrivate, setIsPrivate] = useState(false);
  const [repos, setRepos] = useState<{ name: string; full_name: string }[]>([]);
  const [selectedRepo, setSelectedRepo] = useState("");
  const [loadingRepos, setLoadingRepos] = useState(false);
  const [repoUrl, setRepoUrl] = useState("");
  const [githubToken, setGithubToken] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) {
      setStep("choose");
      setError("");
      setRepoUrl("");
      return;
    }
    // Get GitHub token from session
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.provider_token) {
        setGithubToken(session.provider_token);
      } else {
        setGithubToken(null);
      }
    })();
  }, [open]);

  useEffect(() => {
    setRepoName(projectName.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-"));
  }, [projectName]);

  const fetchRepos = async () => {
    if (!githubToken) return;
    setLoadingRepos(true);
    try {
      const res = await fetch("https://api.github.com/user/repos?sort=updated&per_page=30", {
        headers: { Authorization: `Bearer ${githubToken}` },
      });
      if (!res.ok) throw new Error("Failed to fetch repos");
      const data = await res.json();
      setRepos(data.map((r: any) => ({ name: r.name, full_name: r.full_name })));
    } catch {
      toast.error("Failed to load repositories");
    } finally {
      setLoadingRepos(false);
    }
  };

  const handlePush = async (isNew: boolean) => {
    if (!githubToken) return;
    const targetRepo = isNew ? repoName : selectedRepo.split("/")[1];
    if (!targetRepo) {
      setError("Please enter a repo name");
      return;
    }

    setStep("pushing");
    setError("");

    try {
      const data = await githubPush({
        data: {
          github_token: githubToken,
          repo_name: targetRepo,
          files,
          is_new: isNew,
          is_private: isPrivate,
        },
      });

      setRepoUrl(data.repo_url);
      setStep("done");
      toast.success("Pushed to GitHub!");
    } catch (err: any) {
      setError(err.message || "Push failed");
      setStep(isNew ? "new" : "existing");
    }
  };

  const connectGitHub = async () => {
    const { data } = await supabase.auth.signInWithOAuth({
      provider: "github",
      options: {
        redirectTo: window.location.href,
        scopes: "repo",
      },
    });
    if (data?.url) window.location.href = data.url;
  };

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="bg-card border border-border rounded-xl w-full max-w-md shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <div className="flex items-center gap-2">
              <Github className="w-5 h-5" />
              <h2 className="font-pixel text-sm">Push to GitHub</h2>
            </div>
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-4">
            {!githubToken ? (
              /* Connect GitHub */
              <div className="text-center space-y-4 py-4">
                <p className="text-sm text-muted-foreground">
                  Connect your GitHub account to push code
                </p>
                <Button onClick={connectGitHub} className="gap-2 bg-[#24292f] hover:bg-[#24292f]/90 text-white">
                  <Github className="w-4 h-4" /> Connect GitHub
                </Button>
              </div>
            ) : step === "choose" ? (
              /* Choose new or existing */
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Push {Object.keys(files).length} files to GitHub
                </p>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-12"
                  onClick={() => setStep("new")}
                >
                  <Globe className="w-4 h-4 text-accent" />
                  <div className="text-left">
                    <div className="text-sm font-medium">Create new repository</div>
                    <div className="text-xs text-muted-foreground">Start fresh with a new repo</div>
                  </div>
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-3 h-12"
                  onClick={() => { setStep("existing"); fetchRepos(); }}
                >
                  <Github className="w-4 h-4 text-accent" />
                  <div className="text-left">
                    <div className="text-sm font-medium">Push to existing repo</div>
                    <div className="text-xs text-muted-foreground">Update an existing repository</div>
                  </div>
                </Button>
              </div>
            ) : step === "new" ? (
              /* New repo form */
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Repository name</label>
                  <Input
                    value={repoName}
                    onChange={(e) => setRepoName(e.target.value)}
                    placeholder="my-awesome-app"
                    className="h-9"
                  />
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setIsPrivate(false)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs border transition-colors ${
                      !isPrivate ? "border-accent bg-accent/10 text-accent" : "border-border text-muted-foreground"
                    }`}
                  >
                    <Globe className="w-3.5 h-3.5" /> Public
                  </button>
                  <button
                    onClick={() => setIsPrivate(true)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs border transition-colors ${
                      isPrivate ? "border-accent bg-accent/10 text-accent" : "border-border text-muted-foreground"
                    }`}
                  >
                    <Lock className="w-3.5 h-3.5" /> Private
                  </button>
                </div>
                {error && <p className="text-xs text-red-500">{error}</p>}
                <div className="flex gap-2 pt-1">
                  <Button variant="ghost" size="sm" onClick={() => setStep("choose")}>Back</Button>
                  <Button
                    size="sm"
                    className="flex-1 bg-accent text-white hover:opacity-90 gap-1"
                    onClick={() => handlePush(true)}
                  >
                    <Github className="w-3.5 h-3.5" /> Create & Push
                  </Button>
                </div>
              </div>
            ) : step === "existing" ? (
              /* Existing repo picker */
              <div className="space-y-3">
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Select repository</label>
                {loadingRepos ? (
                  <div className="flex items-center justify-center py-6">
                    <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <div className="max-h-48 overflow-y-auto space-y-1 rounded-lg border border-border p-1">
                    {repos.map((repo) => (
                      <button
                        key={repo.full_name}
                        onClick={() => setSelectedRepo(repo.full_name)}
                        className={`w-full text-left px-3 py-2 rounded-[0.25rem] text-sm transition-colors ${
                          selectedRepo === repo.full_name
                            ? "bg-accent/10 text-accent"
                            : "text-foreground hover:bg-secondary"
                        }`}
                      >
                        {repo.full_name}
                      </button>
                    ))}
                    {repos.length === 0 && (
                      <p className="text-xs text-muted-foreground text-center py-4">No repositories found</p>
                    )}
                  </div>
                )}
                {error && <p className="text-xs text-red-500">{error}</p>}
                <div className="flex gap-2 pt-1">
                  <Button variant="ghost" size="sm" onClick={() => setStep("choose")}>Back</Button>
                  <Button
                    size="sm"
                    className="flex-1 bg-accent text-white hover:opacity-90 gap-1"
                    onClick={() => handlePush(false)}
                    disabled={!selectedRepo}
                  >
                    <Github className="w-3.5 h-3.5" /> Push to Repo
                  </Button>
                </div>
              </div>
            ) : step === "pushing" ? (
              /* Pushing state */
              <div className="flex flex-col items-center py-8 gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-accent" />
                <p className="text-sm text-muted-foreground">Pushing to GitHub...</p>
              </div>
            ) : step === "done" ? (
              /* Success */
              <div className="flex flex-col items-center py-6 gap-3">
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center">
                  <Check className="w-6 h-6 text-emerald-500" />
                </div>
                <p className="text-sm font-medium">Successfully pushed!</p>
                <a
                  href={repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-sm text-accent hover:underline"
                >
                  {repoUrl.replace("https://github.com/", "")} <ExternalLink className="w-3 h-3" />
                </a>
                <Button size="sm" variant="ghost" onClick={onClose} className="mt-2">
                  Done
                </Button>
              </div>
            ) : null}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
