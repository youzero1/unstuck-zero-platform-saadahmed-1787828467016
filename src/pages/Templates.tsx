import { useState, useMemo, useCallback, useRef, useEffect } from "react";
import { useNavigate } from "@/lib/router-compat";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Grid3X3, Sparkles, Repeat2, Loader2, X, ExternalLink, Eye } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabaseClient";
import { toast } from "sonner";
import { PixelLightning } from "@/components/PixelIcons";
import { useTemplates, type Template } from "@/hooks/useTemplates";

const categories = ["All", "SaaS", "Marketing", "E-Commerce", "Personal"];

function TemplateThumbnail({ template }: { template: Template }) {
  const [c1, c2, c3] = template.thumbnail_colors || ["#111", "#222", "#333"];
  return (
    <div
      className="w-full aspect-[16/10] rounded-lg overflow-hidden relative"
      style={{ background: `linear-gradient(135deg, ${c1}, ${c2})` }}
    >
      <div className="absolute inset-0 p-3 flex flex-col gap-1.5">
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full" style={{ background: c3, opacity: 0.8 }} />
          <div className="h-1.5 rounded-full flex-1" style={{ background: c3, opacity: 0.15 }} />
        </div>
        <div className="flex-1 flex gap-1.5">
          {template.icon === "dashboard" ? (
            <>
              <div className="w-1/5 rounded-[0.25rem]" style={{ background: c3, opacity: 0.1 }}>
                <div className="p-1 space-y-1">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-1 rounded-full" style={{ background: c3, opacity: i === 0 ? 0.4 : 0.15 }} />
                  ))}
                </div>
              </div>
              <div className="flex-1 space-y-1.5">
                <div className="flex gap-1">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="flex-1 h-4 rounded-[0.25rem]" style={{ background: c3, opacity: 0.12 }} />
                  ))}
                </div>
                <div className="h-8 rounded-[0.25rem]" style={{ background: c3, opacity: 0.08 }} />
              </div>
            </>
          ) : (
            <div className="flex-1 space-y-1.5">
              <div className="h-10 rounded-[0.25rem] flex items-center justify-center" style={{ background: c3, opacity: 0.12 }}>
                <div className="w-1/2 h-1.5 rounded-full" style={{ background: c3, opacity: 0.3 }} />
              </div>
              <div className="flex gap-1">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex-1 h-6 rounded-[0.25rem]" style={{ background: c3, opacity: 0.1 }} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent" />
    </div>
  );
}

function LivePreview({ template, onClick }: { template: Template; onClick: () => void }) {
  const [loaded, setLoaded] = useState(false);
  const htmlContent = template.files?.["index.html"];

  if (!htmlContent) return <TemplateThumbnail template={template} />;

  return (
    <div
      className="w-full aspect-[16/10] rounded-lg overflow-hidden relative bg-black/50 cursor-pointer group/preview"
      onClick={onClick}
    >
      {!loaded && (
        <div className="absolute inset-0 z-10">
          <TemplateThumbnail template={template} />
        </div>
      )}
      <div className="w-full h-full" style={{ pointerEvents: "none" }}>
        <iframe
          srcDoc={htmlContent}
          title={template.name}
          className="w-full h-full border-0"
          style={{ transform: "scale(0.25)", transformOrigin: "0 0", width: "400%", height: "400%" }}
          sandbox="allow-scripts"
          onLoad={() => setLoaded(true)}
          loading="lazy"
        />
      </div>
      {/* Hover overlay */}
      <div className="absolute inset-0 bg-black/0 group-hover/preview:bg-black/40 transition-colors flex items-center justify-center z-20">
        <div className="opacity-0 group-hover/preview:opacity-100 transition-opacity flex items-center gap-2 px-4 py-2 rounded-full bg-white/90 text-black text-sm font-medium shadow-lg">
          <Eye className="w-4 h-4" /> Preview
        </div>
      </div>
    </div>
  );
}

function PreviewModal({
  template,
  onClose,
  onRemix,
  remixing,
}: {
  template: Template;
  onClose: () => void;
  onRemix: () => void;
  remixing: boolean;
}) {
  const fileKeys = Object.keys(template.files || {});
  const [currentPage, setCurrentPage] = useState("index.html");
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Inject navigation interceptor script into HTML
  const getPageContent = useCallback((page: string) => {
    const raw = template.files?.[page];
    if (!raw) return null;
    // Inject a script before </body> that intercepts .html link clicks
    const navScript = `<script>
document.addEventListener('click', function(e) {
  var link = e.target.closest('a');
  if (!link) return;
  var href = link.getAttribute('href');
  if (href && href.endsWith('.html') && !href.startsWith('http')) {
    e.preventDefault();
    window.parent.postMessage({ type: 'summon-nav', page: href }, '*');
  }
});
</script>`;
    if (raw.includes('</body>')) {
      return raw.replace('</body>', navScript + '</body>');
    }
    return raw + navScript;
  }, [template.files]);

  // Listen for navigation messages from iframe
  useEffect(() => {
    const handler = (e: MessageEvent) => {
      if (e.data?.type === 'summon-nav' && e.data.page) {
        const page = e.data.page.replace(/^\.?\//, ''); // strip leading ./ or /
        if (template.files?.[page]) {
          setCurrentPage(page);
        }
      }
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [template.files]);

  const htmlContent = getPageContent(currentPage);
  const pageNames = fileKeys.filter(f => f.endsWith('.html'));

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col bg-black/80 backdrop-blur-xs"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      {/* Header bar */}
      <div
        className="flex items-center justify-between px-4 py-3 bg-card/95 backdrop-blur-xl border-b border-border shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3">
          <h3 className="font-pixel text-sm text-foreground">{template.name}</h3>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-accent/10 text-accent">
            {template.category}
          </span>
          {/* Page tabs for multi-page templates */}
          {pageNames.length > 1 && (
            <div className="flex items-center gap-1 ml-2">
              {pageNames.map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-2 py-0.5 rounded-[0.25rem] text-[10px] font-medium transition-colors ${
                    currentPage === page
                      ? "bg-accent/20 text-accent"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                  }`}
                >
                  {page.replace('.html', '')}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            className="h-8 text-xs gap-1.5 bg-accent text-white hover:opacity-90"
            onClick={onRemix}
            disabled={remixing}
          >
            {remixing ? (
              <span className="animate-pulse">Remixing...</span>
            ) : (
              <>
                <PixelLightning size={12} white /> Remix This
              </>
            )}
          </Button>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Full-screen iframe */}
      <div className="flex-1 min-h-0" onClick={(e) => e.stopPropagation()}>
        {htmlContent ? (
          <iframe
            ref={iframeRef}
            key={currentPage}
            srcDoc={htmlContent}
            title={`${template.name} - ${currentPage}`}
            className="w-full h-full border-0 bg-white"
            sandbox="allow-scripts allow-same-origin"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            No preview available
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default function Templates() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: templates, isLoading, error } = useTemplates();

  const filtered = useMemo(() => {
    if (!templates) return [];
    return templates.filter((t) => {
      const matchesCategory = activeCategory === "All" || t.category === activeCategory;
      const matchesSearch =
        !search ||
        t.name.toLowerCase().includes(search.toLowerCase()) ||
        t.description.toLowerCase().includes(search.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [templates, activeCategory, search]);

  const handleRemix = useCallback(async (template: Template) => {
    if (!user) {
      toast.error("Sign in to remix templates");
      return;
    }
    setLoadingId(template.id);
    try {
      // 1. Create project
      const { data: project, error: projErr } = await (supabase as any)
        .from("projects")
        .insert({
          owner_id: user.id,
          name: `Remix: ${template.name}`,
          description: template.description,
          status: "active",
          framework: "html",
          is_multi_file: true,
        })
        .select("id")
        .single();
      if (projErr) throw projErr;

      // 2. Copy files
      const fileInserts = Object.entries(template.files).map(([filePath, content]) => ({
        project_id: project.id,
        path: filePath,
        content,
      }));
      const { error: filesErr } = await (supabase as any)
        .from("project_files")
        .insert(fileInserts);
      if (filesErr) throw filesErr;

      // 3. Increment remix count
      await (supabase as any)
        .from("templates")
        .update({ remix_count: (template.remix_count || 0) + 1 })
        .eq("id", template.id);

      // 4. Navigate to builder
      navigate(`/builder?project=${project.id}`);
    } catch (err: any) {
      toast.error("Failed to remix: " + (err.message || "Unknown error"));
    } finally {
      setLoadingId(null);
    }
  }, [user, navigate]);

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6 pb-20 md:pb-8">
      {/* Header */}
      <div>
        <h1 className="font-pixel text-2xl md:text-3xl text-foreground">Templates</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Pre-built, production-quality templates, remix and make them yours
        </p>
      </div>

      {/* Search + Filters */}
      <div className="space-y-3">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search templates..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                activeCategory === cat
                  ? "bg-accent text-white"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="text-center py-16">
          <Loader2 className="w-6 h-6 mx-auto mb-3 animate-spin text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Loading templates...</p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="text-center py-16 text-red-400">
          <p className="text-sm">Failed to load templates</p>
        </div>
      )}

      {/* Grid */}
      {!isLoading && !error && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((template, i) => (
            <motion.div
              key={template.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`group relative rounded-xl border bg-card/50 backdrop-blur-xs overflow-hidden hover:shadow-lg hover:shadow-accent/5 transition-all ${
                template.featured
                  ? "border-accent/30 hover:border-accent/50"
                  : "border-border hover:border-accent/40"
              }`}
            >
              {/* Featured badge */}
              {template.featured && (
                <div className="absolute top-3 right-3 z-10 flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent/90 text-white text-[10px] font-semibold">
                  <Sparkles className="w-3 h-3" /> Featured
                </div>
              )}

              {/* Preview */}
              <div className="p-3 pb-0">
                <LivePreview template={template} onClick={() => setPreviewTemplate(template)} />
              </div>

              {/* Info */}
              <div className="p-3 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-pixel text-sm text-foreground">{template.name}</h3>
                  <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-medium bg-accent/10 text-accent">
                    {template.category}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {template.description}
                </p>
                <div className="flex items-center justify-between pt-1">
                  <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                    <Repeat2 className="w-3 h-3" /> {template.remix_count || 0} remixes
                  </span>
                  <Button
                    size="sm"
                    className="h-7 text-xs gap-1 bg-accent text-white hover:opacity-90"
                    onClick={() => handleRemix(template)}
                    disabled={loadingId === template.id}
                  >
                    {loadingId === template.id ? (
                      <span className="animate-pulse">Remixing...</span>
                    ) : (
                      <>
                        <PixelLightning size={12} white /> Remix This
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {!isLoading && !error && filtered.length === 0 && (
        <div className="text-center py-16 text-muted-foreground">
          <Grid3X3 className="w-8 h-8 mx-auto mb-3 opacity-40" />
          <p className="text-sm">No templates match your search</p>
        </div>
      )}

      {/* Full-screen preview modal */}
      <AnimatePresence>
        {previewTemplate && (
          <PreviewModal
            template={previewTemplate}
            onClose={() => setPreviewTemplate(null)}
            onRemix={() => {
              const t = previewTemplate;
              setPreviewTemplate(null);
              handleRemix(t);
            }}
            remixing={loadingId === previewTemplate.id}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
