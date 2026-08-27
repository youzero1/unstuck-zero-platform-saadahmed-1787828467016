import { useState } from "react";
import { motion } from "framer-motion";
import { FolderKanban, Search, Eye, Trash2, Star, Flag, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { useAdminProjects, useAdminDeleteProject, useAdminToggleProjectPublic } from "@/hooks/useAdmin";

const fade = { hidden: { opacity: 0, y: 12 }, visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.05, duration: 0.4 } }) };

export default function AdminProjects() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedProject, setSelectedProject] = useState<any>(null);

  const { data: projects } = useAdminProjects(search);
  const deleteProject = useAdminDeleteProject();
  const toggleProjectPublic = useAdminToggleProjectPublic();

  const handleDeleteProject = async (projectId: string, projectName: string) => {
    try {
      await deleteProject.mutateAsync(projectId);
      toast.success(`Project "${projectName}" deleted`);
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleTogglePublic = async (project: any) => {
    try {
      await toggleProjectPublic.mutateAsync({ 
        projectId: project.id, 
        isPublic: !project.is_public 
      });
      toast.success(`Project ${!project.is_public ? 'published' : 'unpublished'}`);
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const filteredProjects = projects?.filter((project: any) => {
    if (statusFilter === "all") return true;
    return project.status === statusFilter;
  }) || [];

  return (
    <div className="p-4 md:p-10 max-w-[1200px] mx-auto">
      <motion.div initial="hidden" animate="visible" variants={fade} custom={0} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 md:mb-10">
        <div className="flex items-center gap-3">
          <FolderKanban className="w-6 h-6 text-accent" />
          <div>
            <h1 className="font-pixel text-xl md:text-3xl font-bold text-foreground">Project Management</h1>
            <p className="text-muted-foreground text-sm mt-1">Monitor and moderate user projects.</p>
          </div>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div initial="hidden" animate="visible" variants={fade} custom={1} className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search projects..." 
            value={search} 
            onChange={(e) => setSearch(e.target.value)} 
            className="pl-9"
          />
        </div>
        <select 
          value={statusFilter} 
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-lg bg-background border border-border"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="deployed">Deployed</option>
          <option value="archived">Archived</option>
        </select>
      </motion.div>

      {/* Projects Grid */}
      <motion.div initial="hidden" animate="visible" variants={fade} custom={2}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project: any) => (
            <div key={project.id} className="editorial-card p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="font-semibold mb-1 truncate">{project.name}</h3>
                  <p className="text-xs text-muted-foreground truncate">
                    {project.description || "No description"}
                  </p>
                </div>
                <div className="flex items-center gap-1 ml-2">
                  {project.is_public && (
                    <Badge variant="outline" className="text-xs">
                      <Star className="w-3 h-3 mr-1" />
                      Public
                    </Badge>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-1 mb-4">
                {(project.tech_stack || []).slice(0, 3).map((tech: string) => (
                  <Badge key={tech} variant="secondary" className="text-xs">
                    {tech}
                  </Badge>
                ))}
                {(project.tech_stack || []).length > 3 && (
                  <Badge variant="secondary" className="text-xs">
                    +{(project.tech_stack || []).length - 3}
                  </Badge>
                )}
              </div>

              <div className="flex items-center justify-between mb-4">
                <Badge className={`text-xs ${
                  project.status === 'deployed' ? "bg-green-100 text-green-800" :
                  project.status === 'active' ? "bg-blue-100 text-blue-800" :
                  "bg-gray-100 text-gray-800"
                }`}>
                  {project.status}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {new Date(project.created_at).toLocaleDateString()}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => setSelectedProject(project)}
                    >
                      <Eye className="w-3 h-3 mr-1" /> View
                    </Button>
                  </DialogTrigger>
                </Dialog>

                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleTogglePublic(project)}
                  >
                    <Star className={`w-3 h-3 ${project.is_public ? 'text-yellow-500' : ''}`} />
                  </Button>
                  
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="sm" className="text-destructive">
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Project</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete "{project.name}"? This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDeleteProject(project.id, project.name)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredProjects.length === 0 && (
          <div className="text-center py-12">
            <FolderKanban className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
            <h3 className="font-semibold mb-2">No Projects Found</h3>
            <p className="text-muted-foreground text-sm">
              {search ? "No projects match your search." : "No projects have been created yet."}
            </p>
          </div>
        )}
      </motion.div>

      {/* Project Details Dialog */}
      <Dialog open={!!selectedProject} onOpenChange={() => setSelectedProject(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Project Details</DialogTitle>
          </DialogHeader>
          {selectedProject && (
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">{selectedProject.name}</h3>
                <p className="text-sm text-muted-foreground bg-secondary p-3 rounded-[0.25rem]">
                  {selectedProject.description || "No description provided"}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold mb-2">Status</h4>
                  <Badge className={`text-xs ${
                    selectedProject.status === 'deployed' ? "bg-green-100 text-green-800" :
                    selectedProject.status === 'active' ? "bg-blue-100 text-blue-800" :
                    "bg-gray-100 text-gray-800"
                  }`}>
                    {selectedProject.status}
                  </Badge>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Visibility</h4>
                  <Badge variant={selectedProject.is_public ? "default" : "secondary"}>
                    {selectedProject.is_public ? "Public" : "Private"}
                  </Badge>
                </div>
              </div>

              {selectedProject.tech_stack?.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-2">Tech Stack</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedProject.tech_stack.map((tech: string) => (
                      <Badge key={tech} variant="outline" className="text-xs">
                        {tech}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold mb-1">Created</h4>
                  <p className="text-sm text-muted-foreground">
                    {new Date(selectedProject.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold mb-1">Updated</h4>
                  <p className="text-sm text-muted-foreground">
                    {new Date(selectedProject.updated_at).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {(selectedProject.preview_url || selectedProject.repo_url) && (
                <div className="space-y-2">
                  <h4 className="font-semibold">Links</h4>
                  <div className="flex gap-2">
                    {selectedProject.preview_url && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={selectedProject.preview_url} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="w-3 h-3 mr-1" />
                          Preview
                        </a>
                      </Button>
                    )}
                    {selectedProject.repo_url && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={selectedProject.repo_url} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="w-3 h-3 mr-1" />
                          Repository
                        </a>
                      </Button>
                    )}
                  </div>
                </div>
              )}

              <div className="pt-4 border-t flex gap-2">
                <Button 
                  variant="outline" 
                  onClick={() => handleTogglePublic(selectedProject)}
                  className="flex-1"
                >
                  <Star className="w-3 h-3 mr-1" />
                  {selectedProject.is_public ? "Make Private" : "Make Public"}
                </Button>
                <Button variant="outline" className="flex-1">
                  <Flag className="w-3 h-3 mr-1" />
                  Flag Content
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}