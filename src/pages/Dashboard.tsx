import { EarlyAccessStatusCard } from "@/components/access/EarlyAccessStatusCard";
import { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { Plus, Users, Zap, FolderKanban, Clock, MoreVertical, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "@/lib/router-compat";
import PixelMascot from "@/components/PixelMascot";
import Onboarding from "@/components/Onboarding";
import { PixelLightning, PixelClipboard } from "@/components/PixelIcons";
import { useAuth } from "@/contexts/AuthContext";
import { useProfile } from "@/hooks/useProfile";
import { useProjects, useDeleteProject } from "@/hooks/useProjects";
import { supabase } from "@/lib/supabaseClient";
import ImportProject from "@/components/ImportProject";
import RecoverDrafts from "@/components/RecoverDrafts";
import FavoriteDevs from "@/components/FavoriteDevs";
import { PixelHeart } from "@/components/PixelIcons";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const fade = { hidden: { opacity: 0, y: 12 }, visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.05, duration: 0.4 } }) };

// Cache for multi-file project file counts
const multiFileCountCache = new Map<string, number>();

function timeAgo(date: string) {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function statusClass(status: string) {
  if (status === 'deployed') return 'bg-emerald-100 text-emerald-800';
  if (status === 'active') return 'bg-blue-100 text-blue-800';
  return 'bg-amber-100 text-amber-800';
}

export default function Dashboard() {
  const { profile } = useAuth();
  const { data: profileData } = useProfile();
  const { data: projects, isLoading } = useProjects();
  const deleteProject = useDeleteProject();
  const navigate = useNavigate();
  const [showImport, setShowImport] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [multiFileCounts, setMultiFileCounts] = useState<Record<string, number>>({});
  const [onboardingDone, setOnboardingDone] = useState(
    () => localStorage.getItem("summon_onboarding_done") === "true"
  );

  // Fetch file counts for multi-file projects that have no latest_code
  useEffect(() => {
    if (!projects?.length) return;
    const multiFileProjects = projects.filter(
      (p: any) => p.is_multi_file && !(p as any).latest_code
    );
    if (multiFileProjects.length === 0) return;
    
    const idsToFetch = multiFileProjects
      .filter((p: any) => !multiFileCountCache.has(p.id))
      .map((p: any) => p.id);
    
    if (idsToFetch.length === 0) {
      // Use cache
      const cached: Record<string, number> = {};
      multiFileProjects.forEach((p: any) => {
        const c = multiFileCountCache.get(p.id);
        if (c !== undefined) cached[p.id] = c;
      });
      setMultiFileCounts(cached);
      return;
    }
    
    (async () => {
      const counts: Record<string, number> = {};
      // Batch query: count files per project
      const { data } = await supabase
        .from('project_files')
        .select('project_id')
        .in('project_id', idsToFetch);
      
      if (data) {
        for (const row of data) {
          counts[row.project_id] = (counts[row.project_id] || 0) + 1;
        }
      }
      // Cache + merge with existing
      for (const [id, count] of Object.entries(counts)) {
        multiFileCountCache.set(id, count);
      }
      setMultiFileCounts(prev => ({ ...prev, ...counts }));
    })();
  }, [projects]);

  // Also check Supabase profile for onboarding_done (handles incognito / cleared cache)
  useEffect(() => {
    if (onboardingDone) return;
    (async () => {
      const { data: { user: u } } = await supabase.auth.getUser();
      if (!u) return;
      const { data } = await supabase.from("profiles").select("onboarding_done").eq("id", u.id).single();
      if (data?.onboarding_done) {
        localStorage.setItem("summon_onboarding_done", "true");
        setOnboardingDone(true);
      }
    })();
  }, [onboardingDone]);

  const handleOnboardingComplete = useCallback(async () => {
    localStorage.setItem("summon_onboarding_done", "true");
    setOnboardingDone(true);
    // Persist to Supabase profile
    const { data: { user: u } } = await supabase.auth.getUser();
    if (u) {
      await supabase.from("profiles").update({ onboarding_done: true } as any).eq("id", u.id);
    }
  }, []);

  const p = profileData || profile;
  const displayName = p?.full_name || "Builder";
  const credits = p?.credits ?? 0;
  const projectCount = projects?.length ?? 0;

  if (!onboardingDone) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  return (
    <div className="p-4 md:p-10 max-w-[1200px] mx-auto pb-20 md:pb-10">
      <motion.div initial="hidden" animate="visible" variants={fade} custom={0} className="flex items-center gap-3 md:gap-4 mb-6 md:mb-10">
        <PixelMascot size="md" mood="waving" />
        <div>
          <h1 className="font-pixel text-xl md:text-3xl font-bold text-foreground">Your Workshop</h1>
          <p className="text-muted-foreground text-sm mt-1">Welcome back, {displayName}! What are we building today?</p>
        </div>
      </motion.div>

      <EarlyAccessStatusCard />

      <motion.div initial="hidden" animate="visible" variants={fade} custom={1} className="flex flex-wrap gap-2 md:gap-3 mb-6 md:mb-10">
        <Button size="sm" className="rounded-full bg-accent text-accent-foreground hover:opacity-90" asChild>
          <Link to="/builder?new=1"><Plus className="w-4 h-4 mr-1" /> New Project</Link>
        </Button>
        <Button size="sm" variant="outline" className="rounded-full border-accent text-accent" onClick={() => setShowImport(true)}>
          <PixelClipboard size={12} /> Import Project
        </Button>
        <Button size="sm" variant="outline" className="rounded-full border-accent text-accent" asChild><Link to="/marketplace"><PixelLightning size={12} /> Summon a Dev</Link></Button>
        <Button size="sm" variant="outline" className="rounded-full" asChild><Link to="/marketplace"><Users className="w-4 h-4 mr-1" /> Browse Developers</Link></Button>
      </motion.div>

      <motion.div initial="hidden" animate="visible" variants={fade} custom={2} className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5 mb-6 md:mb-10">
        {[
          { label: "Credits Remaining", value: credits.toLocaleString(), icon: Zap },
          { label: "Projects", value: String(projectCount), icon: FolderKanban },
          { label: "Dev Sessions", value: "-", icon: Users },
          { label: "Uptime", value: "99.9%", icon: Clock },
        ].map((s) => (
          <div key={s.label} className="editorial-card p-4 md:p-6">
            <div className="flex items-center justify-between mb-2 md:mb-3">
              <span className="text-xs md:text-sm font-medium text-muted-foreground">{s.label}</span>
              <s.icon className="w-4 h-4 text-accent" />
            </div>
            <span className="font-pixel text-xl md:text-3xl font-bold text-foreground">{s.value}</span>
          </div>
        ))}
      </motion.div>

      <RecoverDrafts />

      <h2 className="font-pixel text-xl font-bold mb-5 text-foreground">Recent Projects</h2>
      {isLoading ? (
        <div className="text-center py-10 text-muted-foreground">Loading projects...</div>
      ) : !projects?.length ? (
        <div className="editorial-card p-6 md:p-10 text-center">
          <PixelMascot size="lg" mood="happy" className="mx-auto mb-4" />
          <h3 className="font-pixel text-xl font-bold mb-2 text-foreground">No projects yet!</h3>
          <p className="text-muted-foreground text-sm mb-4">Create your first project to get started.</p>
          <Button className="rounded-full bg-accent text-accent-foreground hover:opacity-90" asChild><Link to="/builder?new=1"><Plus className="w-4 h-4 mr-1" /> New Project</Link></Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((proj: any, i) => {
            // Extract code from latest_code or preview_url
            let code = (proj as any).latest_code || '';
            if (!code && proj.preview_url?.startsWith('data:text/html;base64,')) {
              try {
                const base64 = proj.preview_url.replace('data:text/html;base64,', '');
                code = decodeURIComponent(escape(atob(base64)));
              } catch {}
            }

            return (
              <motion.div key={proj.id} initial="hidden" animate="visible" variants={fade} custom={i + 3}
                className="rounded-xl border border-border bg-card overflow-hidden cursor-pointer group hover:border-accent/30 hover:shadow-[0_0_20px_rgba(249,115,22,0.06)] transition-all duration-300" onClick={() => navigate(`/builder?project=${proj.id}`)}>
                {/* Preview thumbnail, Lovable/v0 style */}
                <div className="relative w-full aspect-[16/10] overflow-hidden bg-black/40 rounded-t-xl">
                  {code ? (
                    <div className="absolute inset-0 overflow-hidden" ref={(el) => {
                      if (el) {
                        const iframe = el.querySelector('iframe');
                        if (iframe) {
                          const scale = el.offsetWidth / 1280;
                          iframe.style.transform = `scale(${scale})`;
                        }
                      }
                    }}>
                      <iframe
                        srcDoc={code}
                        className="border-0 origin-top-left"
                        sandbox="allow-scripts"
                        style={{ 
                          pointerEvents: 'none', 
                          width: '1280px', 
                          height: '800px',
                          transformOrigin: 'top left',
                        }}
                        title={`Preview of ${proj.name}`}
                      />
                      {/* Gradient fade at bottom */}
                      <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-card to-transparent" />
                    </div>
                  ) : (proj as any).is_multi_file ? (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-accent/5 via-accent/10 to-accent/5 gap-2 px-4">
                      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-accent/15 text-accent text-[11px] font-bold tracking-wide">
                        <Zap className="w-3 h-3" />
                        React + Vite
                      </div>
                      <span className="font-pixel text-sm text-foreground text-center truncate max-w-full">{proj.name}</span>
                      {multiFileCounts[proj.id] ? (
                        <span className="text-[11px] text-muted-foreground">{multiFileCounts[proj.id]} files</span>
                      ) : null}
                    </div>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-accent/5 to-accent/10">
                      <PixelMascot size="sm" mood="idle" />
                    </div>
                  )}
                  {/* Three-dot menu */}
                  <div className="absolute top-2 right-2 opacity-70 hover:opacity-100 transition-opacity z-10">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <button className="p-1.5 rounded-md bg-background/80 backdrop-blur-xs hover:bg-background shadow-xs">
                          <MoreVertical className="w-4 h-4 text-foreground" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenuItem
                          className="text-destructive focus:text-destructive"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteTarget({ id: proj.id, name: proj.name });
                          }}
                        >
                          <Trash2 className="w-4 h-4 mr-2" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
                {/* Card info */}
                <div className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-foreground truncate">{proj.name}</h3>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      {proj.deployed_url && (
                        <a
                          href={proj.deployed_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="text-xs px-2.5 py-0.5 rounded-full font-semibold bg-emerald-100 text-emerald-700 hover:bg-emerald-200 transition-colors flex items-center gap-1"
                        >
                          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                          Live
                        </a>
                      )}
                      <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${statusClass(proj.status)}`}>{proj.status}</span>
                    </div>
                  </div>
                  {(proj as any).subdomain && (proj as any).deployed_url ? (
                    <div className="flex items-center gap-2">
                      <a
                        href={(proj as any).deployed_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-xs text-emerald-500 hover:text-emerald-400 truncate font-medium"
                      >
                        {(proj as any).subdomain}.summon.dev
                      </a>
                      {(proj as any).last_deployed_at && (
                        <span className="text-[10px] text-muted-foreground/60">
                          deployed {timeAgo((proj as any).last_deployed_at)}
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-xs text-muted-foreground/50 italic">Not deployed</span>
                  )}
                  <span className="text-xs text-muted-foreground">Updated {timeAgo(proj.updated_at)}</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
      {/* My Devs Section */}
      <motion.div initial="hidden" animate="visible" variants={fade} custom={5} className="mt-8 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-pixel text-xl font-bold text-foreground flex items-center gap-2">
            <PixelHeart size={16} /> My Devs
          </h2>
          <Link to="/my-devs" className="text-xs text-accent font-bold hover:underline">View All</Link>
        </div>
        <FavoriteDevs limit={4} showViewAll />
      </motion.div>

      {showImport && <ImportProject onClose={() => setShowImport(false)} />}

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {deleteTarget?.name}?</AlertDialogTitle>
            <AlertDialogDescription>This can't be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (deleteTarget) {
                  deleteProject.mutate(deleteTarget.id);
                  setDeleteTarget(null);
                }
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
