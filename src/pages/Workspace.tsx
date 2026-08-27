import { useState } from "react";
import { motion } from "framer-motion";
import { Search, MoreVertical, ExternalLink, Trash2, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useNavigate } from "@/lib/router-compat";
import { toast } from "sonner";
import { useProjects, useDeleteProject } from "@/hooks/useProjects";
import PixelMascot from "@/components/PixelMascot";

const filterOptions = ["All", "active", "deployed", "archived"];

const fade = { hidden: { opacity: 0, y: 12 }, visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.04, duration: 0.4 } }) };

function statusClass(status: string) {
  if (status === 'deployed') return 'bg-emerald-100 text-emerald-800';
  if (status === 'active') return 'bg-blue-100 text-blue-800';
  return 'bg-amber-100 text-amber-800';
}

function timeAgo(date: string) {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function Workspace() {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const { data: projects, isLoading } = useProjects();
  const deleteProject = useDeleteProject();
  const navigate = useNavigate();

  const filtered = (projects || []).filter(p =>
    (filter === "All" || p.status === filter) &&
    (search === "" || p.name.toLowerCase().includes(search.toLowerCase()))
  );

  const handleDelete = async (id: string) => {
    try { await deleteProject.mutateAsync(id); toast.success("Project deleted"); } catch (err: any) { toast.error(err.message); }
  };

  return (
    <div className="p-4 md:p-10 max-w-[1200px] mx-auto">
      <motion.div initial="hidden" animate="visible" variants={fade} custom={0} className="mb-8">
        <h1 className="font-pixel text-xl md:text-3xl font-bold text-foreground">Projects</h1>
        <p className="text-muted-foreground text-sm mt-1">All your projects in one place.</p>
      </motion.div>

      <motion.div initial="hidden" animate="visible" variants={fade} custom={1} className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search projects..." className="pl-11 rounded-full py-3" />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {filterOptions.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors capitalize ${
                filter === f ? "bg-accent text-accent-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}>{f}</button>
          ))}
        </div>
      </motion.div>

      {isLoading ? (
        <div className="text-center py-10 text-muted-foreground">Loading projects...</div>
      ) : !filtered.length ? (
        <div className="editorial-card p-10 text-center">
          <PixelMascot size="lg" mood="happy" className="mx-auto mb-4" />
          <p className="text-muted-foreground">No projects found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5">
          {filtered.map((p, i) => (
            <motion.div key={p.id} initial="hidden" animate="visible" variants={fade} custom={i + 2}
              className="editorial-card-hover overflow-hidden cursor-pointer group" onClick={() => navigate(`/builder?project=${p.id}`)}>
              {/* Preview thumbnail */}
              {p.code ? (
                <div className="relative w-full aspect-[16/10] bg-white overflow-hidden">
                  <iframe
                    srcDoc={p.code}
                    sandbox="allow-scripts"
                    className="border-0 pointer-events-none"
                    style={{ width: '1280px', height: '800px', transform: `scale(${1/4.5})`, transformOrigin: 'top left' }}
                    title={p.name}
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent opacity-60" />
                </div>
              ) : (
                <div className="w-full aspect-[16/10] bg-secondary flex items-center justify-center">
                  <PixelMascot size="sm" mood="happy" className="opacity-30" />
                </div>
              )}
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-pixel text-sm text-foreground">{p.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${statusClass(p.status)}`}>{p.status}</span>
                      {(p as any).deployed_url && (
                        <a href={(p as any).deployed_url} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()} className="text-[10px] text-accent hover:underline truncate max-w-[150px]">
                          {(p as any).subdomain ? `${(p as any).subdomain}.summon.dev` : 'Deployed'}
                        </a>
                      )}
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild onClick={e => e.stopPropagation()}><Button variant="ghost" size="icon" className="h-7 w-7 opacity-70 hover:opacity-100"><MoreVertical className="w-3.5 h-3.5" /></Button></DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={(e) => { e.stopPropagation(); navigate(`/builder?project=${p.id}`); }}><Settings className="w-3.5 h-3.5 mr-2" /> Edit</DropdownMenuItem>
                      {(p as any).deployed_url && <DropdownMenuItem onClick={e => { e.stopPropagation(); window.open((p as any).deployed_url, '_blank'); }}><ExternalLink className="w-3.5 h-3.5 mr-2" /> Open</DropdownMenuItem>}
                      <DropdownMenuItem className="text-destructive" onClick={(e) => { e.stopPropagation(); handleDelete(p.id); }}><Trash2 className="w-3.5 h-3.5 mr-2" /> Delete</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                {p.tech_stack && (
                  <div className="flex flex-wrap gap-1 mb-2">
                    {p.tech_stack.slice(0, 3).map((s: string) => <span key={s} className="pill-tag text-[10px]">{s}</span>)}
                  </div>
                )}
                <span className="text-[10px] text-muted-foreground">{timeAgo(p.updated_at)}</span>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
