import { LockedAction } from "@/components/access/LockedAction";
import { useAccess } from "@/hooks/useAccess";
import { useState, useEffect, useRef, useMemo } from "react";
import { publishSite } from "@/lib/publishSite.functions";
import { useSearchParams } from "@/lib/router-compat";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Monitor, Tablet, Smartphone, Code, Download, Rocket, RotateCcw, Square, X, Compass, Copy, ExternalLink, Check, Zap, ImageIcon, Pencil, Undo2, Redo2, FolderTree, Database, Github, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";
import PixelMascot from "@/components/PixelMascot";
import { PixelLightning, PixelCompass, PixelChat, PixelNote, PixelEye } from "@/components/PixelIcons";
import ArchitectProgress from "@/components/ArchitectProgress";
import StreamingFeedback, { StreamingCodeView } from "@/components/StreamingFeedback";
import SummonModal from "@/components/SummonModal";
import DevChat from "@/components/DevChat";
import { useAuth } from "@/contexts/AuthContext";
import { useAIBuilder, BuilderMode, ArchitectPhase } from "@/hooks/useAIBuilder";
import { useSubscription, useCreditBalance } from "@/hooks/useBilling";
import RequirementsGathering from "@/components/RequirementsGathering";
import ProjectPlanning from "@/components/ProjectPlanning";
import BuildCommentary, { useBuildProgress } from "@/components/BuildCommentary";
import PlanDisplay from "@/components/PlanDisplay";
import { useMultiFileBuilder } from "@/hooks/useMultiFileBuilder";
import { ModelSelector } from "@/components/ModelSelector";
import { useAutoSave } from "@/hooks/useAutoSave";
import { trackEvent } from "@/lib/analytics";
import ChoiceBubbles from "@/components/ChoiceBubbles";
import CodeEditor from "@/components/CodeEditor";
import MultiFileEditor from "@/components/MultiFileEditor";
import FileTree from "@/components/FileTree";
import IframePreview, { buildPreviewHTML } from "@/components/IframePreview";
import IntegrationsPanel from "@/components/IntegrationsPanel";
import DatabasePanel from "@/components/DatabasePanel";
import { useProjectDatabase } from "@/hooks/useProjectDatabase";
import { exportProjectAsZip } from "@/lib/zipExport";
import GitHubPushModal from "@/components/GitHubPushModal";
import { supabase } from "@/lib/supabaseClient";
import { useActiveHelpRequests } from "@/hooks/useHelpRequests";
import SummonFab from "@/components/builder/SummonFab";


type ViewMode = "desktop" | "tablet" | "mobile";
type MobilePanel = "chat" | "preview" | "code" | "files";

const freePrompts = [
  "Build a landing page",
  "Create a dashboard",
  "Design a portfolio",
  "Make a todo app",
];

const architectPrompts = [
  "I want to build a SaaS product",
  "Help me plan a marketplace",
  "I need an app for my business",
  "Let's build something together",
];

export default function Builder() {
  console.log("🔍 Builder component rendering");
  const [searchParams, setSearchParams] = useSearchParams();
  const projectId = searchParams.get("project");
  console.log("🔍 URL project param:", projectId);
  const { user } = useAuth();
  const { approved: accessApproved } = useAccess();
  console.log("🔍 User auth state:", !!user);
  const [input, setInput] = useState("");
  const [attachments, setAttachments] = useState<Array<{base64: string; mediaType: string; name: string}>>([]);
  const [viewMode, setViewMode] = useState<ViewMode>("desktop");
  const [showCode, setShowCode] = useState(false);
  const [showSummonModal, setShowSummonModal] = useState(false);
  const [chatHelpRequestId, setChatHelpRequestId] = useState<string | null>(null);
  const [mobilePanel, setMobilePanel] = useState<MobilePanel>("chat");
  const [showIntegrations, setShowIntegrations] = useState(false);
  const [showDatabase, setShowDatabase] = useState(false);
  const [isDeploying, setIsDeploying] = useState(false);
  const [allowRemix, setAllowRemix] = useState(false);
  const [deployStage, setDeployStage] = useState<'idle' | 'uploading' | 'deploying' | 'live'>('idle');
  const [deployedUrl, setDeployedUrl] = useState<string | null>(null);
  const [deployedSubdomain, setDeployedSubdomain] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showDeployGlow, setShowDeployGlow] = useState(false);
  const [publishedFingerprint, setPublishedFingerprint] = useState<string | null>(null);
  const [isRenaming, setIsRenaming] = useState(false);
  const [showGitHubModal, setShowGitHubModal] = useState(false);
  const [renameValue, setRenameValue] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const {
    messages,
    currentCode,
    isGenerating,
    streamingText,
    mode,
    projectId: builderProjectId,
    projectName,
    opusMode,
    modelTier,
    isMultiFileProject,
    setMode,
    setOpusMode,
    setModelTier,
    generate,
    stopGenerating,
    resetChat,
    setCurrentCode,
    loadProject,
    renameProject,
    undoCount,
    redoCount,
    undo,
    redo,
    undoToMessage,
    // New architect phase management
    architectPhase,
    setArchitectPhase,
    requirements,
    setRequirements,
    projectPlan,
    setProjectPlan,
    currentPlan,
    isAwaitingPlanApproval,
    approvePlan,
    revisePlan,
    isReadyToBuild,
    buildSummary,
  } = useAIBuilder();

  const { data: subscription } = useSubscription();
  const creditBalance = useCreditBalance();
  
  // Add build progress for architect mode
  const { progress: buildProgress, currentPhase } = useBuildProgress(
    mode === 'architect' && architectPhase === 'building' && isGenerating
  );
  
  const [chatCollapsed, setChatCollapsed] = useState(false);
  const [showFileTree, setShowFileTree] = useState(false);
  const [isMultiFile, setIsMultiFile] = useState(false);
  const [framework, setFramework] = useState<"html" | "react-vite">("react-vite");

  const { database: projectDatabase } = useProjectDatabase(builderProjectId);
  const { data: activeRequests } = useActiveHelpRequests();
  const activeSession = activeRequests?.find((r: any) => r.status === 'active');

  // Expose database info on window for useAIBuilder to pick up
  useEffect(() => {
    if (projectDatabase?.status === 'ready') {
      (window as any).__summonDatabase = {
        supabase_url: projectDatabase.supabase_url,
        anon_key: projectDatabase.anon_key,
        schema: projectDatabase.schema,
      };
    } else {
      delete (window as any).__summonDatabase;
    }
    return () => { delete (window as any).__summonDatabase; };
  }, [projectDatabase]);

  const multiFile = useMultiFileBuilder({
    projectId: builderProjectId,
    isMultiFile,
    framework,
  });

  // Auto-save every change so work is never lost
  const filesToAutoSave = useMemo(() => {
    if (isMultiFile && multiFile.allFiles && Object.keys(multiFile.allFiles).length > 0) {
      return multiFile.allFiles as Record<string, string>;
    }
    return currentCode ? { "index.html": currentCode } : {};
  }, [isMultiFile, multiFile.allFiles, currentCode]);

  const autoSave = useAutoSave({ projectId: builderProjectId, files: filesToAutoSave });

  // Fingerprint of what would be published right now, so we only allow a
  // publish when something actually changed since the last one.
  const currentFingerprint = useMemo(() => {
    const entries = Object.entries(filesToAutoSave).sort(([a], [b]) => a.localeCompare(b));
    if (entries.length === 0) return null;
    const raw = `${allowRemix ? "remix" : "norremix"}|` + entries.map(([p, c]) => `${p}:${c}`).join("\n");
    let hash = 0;
    for (let i = 0; i < raw.length; i++) {
      hash = (hash * 31 + raw.charCodeAt(i)) | 0;
    }
    return `${raw.length}-${hash}`;
  }, [filesToAutoSave, allowRemix]);

  const hasUnpublishedChanges = !publishedFingerprint || currentFingerprint !== publishedFingerprint;

  // Detect multi-file mode when project loads
  useEffect(() => {
    if (!builderProjectId) return;
    supabase
      .from("projects")
      .select("is_multi_file, framework")
      .eq("id", builderProjectId)
      .single()
      .then(({ data }) => {
        if (data) {
          setIsMultiFile(!!(data as any).is_multi_file);
          setFramework(((data as any).framework as any) || "html");
          if ((data as any).is_multi_file) setShowFileTree(true);
        }
      });
  }, [builderProjectId]);

  // Migrate single-file to VFS when we have code but no VFS
  useEffect(() => {
    if (currentCode && !isMultiFile && builderProjectId && multiFile.vfs && multiFile.fileTree.length === 0) {
      multiFile.migrateFromSingleFile(currentCode);
    }
  }, [currentCode, isMultiFile, builderProjectId, multiFile.vfs, multiFile.fileTree.length]);

  // Set multi-file context on window for useAIBuilder to pick up
  useEffect(() => {
    if (isMultiFile && Object.keys(multiFile.allFiles).length > 0) {
      (window as any).__summonMultiFiles = multiFile.allFiles;
      (window as any).__summonFramework = framework;
    } else {
      delete (window as any).__summonMultiFiles;
      delete (window as any).__summonFramework;
    }
    return () => {
      delete (window as any).__summonMultiFiles;
      delete (window as any).__summonFramework;
    };
  }, [isMultiFile, multiFile.allFiles, framework]);

  // Listen for multi-file AI response
  useEffect(() => {
    const handler = async (e: Event) => {
      const { rawText, buildSummary } = (e as CustomEvent).detail;
      
      // Parse the file blocks, don't depend on VFS existing
      const { FileStreamParser } = await import("@/lib/fileStreamParser");
      // IMPORTANT: getFilesAsRecord() returns path -> string. getAllFiles() returns
      // path -> file object, which would corrupt every existing file to "[object Object]".
      const existingFiles: Record<string, string> = multiFile.vfs
        ? multiFile.vfs.getFilesAsRecord()
        : multiFile.allFiles;
      const parser = new FileStreamParser(
        {
          onFileComplete: async (path, content) => {
            if (multiFile.vfs) {
              await multiFile.vfs.createFile(path, content);
            }
          },
          onEditApplied: () => {},
        },
        existingFiles as Record<string, string>
      );
      parser.feed(rawText);
      
      // Get all parsed files
      const completed = parser.getCompletedFiles();
      console.log("📁 Parsed files from build:", Object.keys(completed));
      
      if (Object.keys(completed).length === 0) {
        console.warn("⚠️ No files parsed from build response");
        return;
      }
      
      // Merge with existing files and set directly via setAllFiles (bypasses VFS requirement)
      const merged = { ...existingFiles, ...completed };
      multiFile.setAllFiles(merged as Record<string, string>);
      
      // Also write to VFS if available
      if (multiFile.vfs) {
        for (const [path, content] of Object.entries(completed)) {
          await multiFile.vfs.createFile(path, content);
        }
      }
      
      // Always set framework when we detect React files
      const hasReactFiles = Object.keys(completed).some(p => p.endsWith('.tsx') || p.endsWith('.jsx'));
      if (hasReactFiles) {
        setFramework("react-vite");
      }
      
      // Mark project as multi-file
      if (!isMultiFile) {
        setIsMultiFile(true);
        setShowFileTree(true);
        if (builderProjectId) {
          supabase.from("projects").update({ is_multi_file: true, framework: "react-vite" } as any).eq("id", builderProjectId);
        }
      }
      
      // Select the App file for preview
      const appFile = Object.keys(completed).find(p => p.includes('App.tsx') || p.includes('App.jsx'));
      if (appFile) multiFile.selectFile(appFile);
      
      // Save thumbnail
      if (builderProjectId) {
        const fileCount = Object.keys(merged).length;
        const projectName = document.title.replace(', SUMMON', '').trim() || 'React App';
        const thumbHtml = `<!DOCTYPE html><html><head><style>*{margin:0;box-sizing:border-box}body{font-family:system-ui,sans-serif;background:linear-gradient(135deg,#1a1a2e,#16213e);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;gap:12px}.badge{background:rgba(249,115,22,0.15);color:#f97316;padding:4px 12px;border-radius:20px;font-size:11px;font-weight:700;letter-spacing:0.5px;display:flex;align-items:center;gap:4px}.name{font-size:18px;font-weight:700}.files{font-size:12px;opacity:0.6}</style></head><body><div class="badge">⚡ React + Vite</div><div class="name">${projectName.replace(/</g, '&lt;')}</div><div class="files">${fileCount} files</div></body></html>`;
        supabase.from('projects').update({ latest_code: thumbHtml } as any).eq('id', builderProjectId).then(() => {});
      }
    };

    window.addEventListener("summon:multifile-done", handler);
    return () => window.removeEventListener("summon:multifile-done", handler);
  }, [multiFile.vfs, multiFile.allFiles, isMultiFile, builderProjectId]);

  // iOS keyboard fix: prevent page scroll and adjust viewport
  const chatInputRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const vv = window.visualViewport;
    const isMobile = window.innerWidth < 768;
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    
    if (!vv || !isMobile) return;
    
    // NOTE: We no longer add builder-ios-fix to body because the Builder stays mounted
    // via CSS show/hide. Adding position:fixed to body breaks scrolling on ALL other pages.
    // The DashboardLayout now uses h-[100dvh] overflow-hidden which handles containment.
    
    const onResize = () => {
      if (chatContainerRef.current && chatInputRef.current) {
        // On iOS, when keyboard opens, visualViewport.height shrinks
        // We need to adjust the container to fit the visible area
        const container = chatContainerRef.current;
        const offsetTop = container.getBoundingClientRect().top;
        const availableHeight = vv.height - offsetTop;
        container.style.height = `${availableHeight}px`;
        container.style.maxHeight = `${availableHeight}px`;
        // Scroll messages to bottom
        chatEndRef.current?.scrollIntoView({ behavior: 'instant' as any });
      }
    };
    const onScroll = () => {
      // Prevent iOS from scrolling the page when keyboard is open
      if (isIOS && chatContainerRef.current) {
        const container = chatContainerRef.current;
        const offsetTop = container.getBoundingClientRect().top;
        if (offsetTop < 0) {
          window.scrollTo(0, 0);
        }
      }
    };
    vv.addEventListener('resize', onResize);
    vv.addEventListener('scroll', onScroll);
    return () => {
      vv.removeEventListener('resize', onResize);
      vv.removeEventListener('scroll', onScroll);
      // Clean up (no longer adding builder-ios-fix to body)
      // Reset height on unmount
      if (chatContainerRef.current) {
        chatContainerRef.current.style.height = '';
        chatContainerRef.current.style.maxHeight = '';
      }
    };
  }, []);

  // Handle ?new=1, wipe all builder state and start a blank project
  useEffect(() => {
    if (searchParams.get("new") === null) return;
    resetChat();
    setIsMultiFile(false);
    setShowFileTree(false);
    setFramework("react-vite");
    multiFile.setAllFiles({});
    setSearchParams({}, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    console.log("🔍 Builder useEffect - URL params changed");
    try {
      if (searchParams.get("new") !== null) return;
      const pid = searchParams.get("project");
      console.log("🔍 Project ID from URL:", pid);
      if (pid) {
        console.log("🔍 Calling loadProject for:", pid);
        loadProject(pid);
      }
      // If arriving from Templates with a prompt, auto-generate
      const templatePrompt = searchParams.get("template_prompt");
      if (templatePrompt && pid) {
        console.log("🔍 Template prompt detected:", templatePrompt);
        // Small delay to let project load first
        const t = setTimeout(() => {
          generate(templatePrompt);
          // Clean up the URL param
          const newParams = new URLSearchParams(searchParams);
          newParams.delete("template_prompt");
          setSearchParams(newParams, { replace: true });
        }, 500);
        return () => clearTimeout(t);
      }
    } catch (error) {
      console.error("❌ Error in Builder URL params useEffect:", error);
    }
    return undefined;
  }, [searchParams, loadProject]);

  // Load existing project files when a project is active (URL param or loaded project)
  const activeProjectId = projectId || builderProjectId;
  useEffect(() => {
    if (!activeProjectId || !user) return;

    const loadProjectFiles = async () => {
      try {
        const projectId = activeProjectId;
        console.log("🔍 loadProjectFiles started for projectId:", projectId);
        // Load project files from project_files table (for multi-file projects)
        const { data: files, error: filesErr } = await supabase
          .from("project_files")
          .select("*")
          .eq("project_id", projectId)
          .order("path");
          
        if (filesErr) {
          console.error("❌ Error loading project files:", filesErr);
          return;
        }
        
        console.log("📁 Found", files?.length || 0, "project files");
        
        // Only proceed if we have files and they're not already loaded
        if (files && files.length > 0) {
          console.log(`Found ${files.length} project files for project ${projectId}`);
          
          if (files.length === 1 && files[0].path === "index.html") {
            // Single HTML file project - let useAIBuilder's loadProject handle this
            console.log("Single HTML file project - useAIBuilder loadProject will handle this");
          } else if (files.length > 1) {
            // Multi-file project - this is what we need to handle!
            const vfsFiles: Record<string, string> = {};
            files.forEach(file => {
              vfsFiles[file.path] = file.content;
            });
            
            console.log("Multi-file project detected:", Object.keys(vfsFiles));
            
            // Smart framework detection for mixed projects
            const filePaths = Object.keys(vfsFiles);
            const hasReactFiles = filePaths.some(path => path.endsWith('.tsx') || path.endsWith('.jsx'));
            const hasHtmlFiles = filePaths.some(path => path.endsWith('.html'));
            
            // Smart mixed structure detection - only flag as mixed if there are HTML files
            // that look like content pages (not just index.html which is normal for React projects)
            const htmlFiles = filePaths.filter(path => path.endsWith('.html'));
            const isMixedStructure = hasReactFiles && htmlFiles.length > 0 && 
              htmlFiles.some(path => {
                // Allow standard React project files
                const fileName = path.split('/').pop()?.toLowerCase() || '';
                const allowedHtmlFiles = ['index.html', 'public/index.html'];
                return !allowedHtmlFiles.includes(path.toLowerCase()) && 
                       !allowedHtmlFiles.includes(fileName);
              });
            
            if (isMixedStructure) {
              console.log("⚠️ Mixed file structure detected (HTML + React) - filtering to HTML only to prevent crashes");
              // Filter out React files to prevent import errors in HTML context
              const htmlOnlyFiles: Record<string, string> = {};
              for (const [path, content] of Object.entries(vfsFiles)) {
                if (path.endsWith('.html') || path.endsWith('.css') || path.endsWith('.js')) {
                  htmlOnlyFiles[path] = content;
                } else {
                  console.log(`🚫 Skipping React file: ${path}`);
                }
              }
              // Replace vfsFiles with filtered version
              Object.keys(vfsFiles).forEach(key => delete vfsFiles[key]);
              Object.assign(vfsFiles, htmlOnlyFiles);
              console.log("✅ Filtered to HTML-compatible files:", Object.keys(vfsFiles));
              
              // Force framework to HTML for mixed projects
              setFramework("html");
              console.log("🔧 Set framework to HTML for mixed project");
            }
            
            // Only set up multi-file if not already configured
            if (!isMultiFile && Object.keys(multiFile.allFiles).length === 0) {
              console.log("🔄 Setting up multi-file project state");
              console.log("🔍 Before multi-file setup:", { 
                hasCurrentCode: !!currentCode, 
                currentCodeLength: currentCode?.length,
                isMultiFile,
                existingMultiFileCount: Object.keys(multiFile.allFiles).length 
              });
              setIsMultiFile(true);
              setShowFileTree(true);
              multiFile.setAllFiles(vfsFiles);
              console.log("✅ Multi-file setup complete, files set:", Object.keys(vfsFiles));
              
              // AUTO-FIX: Update database if project is incorrectly marked as single-file
              if (projectId && !isMultiFileProject) {
                console.log("🔧 AUTO-FIX: Database says single-file but we have multi-file. Correcting...");
                supabase.from("projects").update({ 
                  is_multi_file: true, 
                  framework: "react-vite" 
                } as any).eq("id", projectId).then(({ error }: { error: any }) => {
                  if (!error) {
                    console.log("✅ Database corrected: project now marked as multi-file");
                  }
                });
              }
              
              // Add welcome message for remix (only if no messages exist and we actually loaded files)
              if (messages.length === 0 && !isGenerating) {
                // Get project name from builderProjectId state (set by useAIBuilder's loadProject)
                const welcomeMessage = projectName 
                  ? `🎨 **Project "${projectName}" loaded!** I can see your multi-file project. What would you like to modify or add?`
                  : `🎨 **Project loaded!** I can see your multi-file project. What would you like to modify or add?`;
                
                toast.success(welcomeMessage);
              }
            } else {
              console.log("Multi-file already set up or files already loaded");
            }
          }
        } else {
          console.log("No project files found in project_files table");
        }
        
      } catch (error) {
        console.error("Failed to load project files:", error);
        // Don't show error toast here - let the main loadProject handle user-facing errors
      }
    };
    
    // Add a delay to let useAIBuilder's loadProject complete first  
    const timeoutId = setTimeout(loadProjectFiles, 300); // Increased delay
    return () => clearTimeout(timeoutId);
  }, [activeProjectId, user, isMultiFile, multiFile.allFiles, messages.length, isGenerating, projectName]);

  // Sync project ID to URL so refreshing/returning preserves the project
  useEffect(() => {
    if (searchParams.get("new") !== null) return;
    if (builderProjectId && searchParams.get("project") !== builderProjectId) {
      setSearchParams({ project: builderProjectId }, { replace: true });
    }
  }, [builderProjectId, searchParams, setSearchParams]);

  const quickPrompts = mode === 'architect' ? architectPrompts : freePrompts;

  useEffect(() => {
    // Immediate + delayed scroll to handle DOM rendering timing
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    const t = setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    return () => clearTimeout(t);
  }, [messages, isGenerating]);

  // Scroll to bottom on initial page load (persisted messages may render after mount)
  useEffect(() => {
    const attempts = [0, 100, 300, 600, 1000];
    const timers = attempts.map(ms => setTimeout(() => {
      chatEndRef.current?.scrollIntoView({ behavior: 'instant' as any });
    }, ms));
    return () => timers.forEach(clearTimeout);
  }, []);

  // Scroll to bottom when switching back to chat tab (needs multiple attempts since DOM re-mounts)
  useEffect(() => {
    if (mobilePanel === 'chat') {
      // Multiple attempts to catch DOM mount timing
      const attempts = [0, 50, 150, 300];
      const timers = attempts.map(ms => setTimeout(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'instant' as any });
      }, ms));
      return () => timers.forEach(clearTimeout);
    }
    return undefined;
  }, [mobilePanel]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + "px";
    }
  }, [input]);

  const handleSend = () => {
    if (!input.trim() || isGenerating) return;
    if (!accessApproved) {
      toast.error("Building unlocks once your early access request is approved.");
      return;
    }
    generate(input.trim());
    setInput("");
    setAttachments([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // "Fix this" from the preview error panel
  useEffect(() => {
    const onFixError = (e: Event) => {
      const detail = (e as CustomEvent<{ message: string; file?: string }>).detail;
      if (!detail?.message) return;
      const prompt = `The preview is failing with this error${detail.file ? ` in ${detail.file}` : ""}:\n\n${detail.message}\n\nPlease fix it.`;
      if (isGenerating) {
        setInput(prompt);
        return;
      }
      generate(prompt);
    };
    window.addEventListener("summon:fix-error", onFixError);
    return () => window.removeEventListener("summon:fix-error", onFixError);
  }, [isGenerating, generate]);



  const handleDownload = () => {
    if (isMultiFile && multiFile.allFiles && Object.keys(multiFile.allFiles).length > 0) {
      exportProjectAsZip(multiFile.allFiles, projectName || "summon-app");
      toast.success("ZIP downloaded!");
      return;
    }
    if (!currentCode) return;
    const blob = new Blob([currentCode], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "summon-app.html";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Downloaded!");
  };

  const handleSummon = () => {
    setShowSummonModal(true);
  };

  const handleDeploy = async () => {
    if (isDeploying) return;

    if (!builderProjectId) {
      toast.error("Save your project first by generating some code!");
      return;
    }

    const hasMultiFiles = isMultiFile && Object.keys(multiFile.allFiles).length > 0;
    if (!currentCode && !hasMultiFiles) {
      toast.error("Nothing to publish yet, build something first!");
      return;
    }

    if (!hasUnpublishedChanges) {
      toast.info("Latest version already published, nothing new to send.");
      return;
    }


    setIsDeploying(true);
    setDeployStage('uploading');
    trackEvent('deploy_started');
    try {
      // Build a self-contained static page in the browser, then upload it.
      const { buildPreviewHTML } = await import("@/components/IframePreview");
      const html = hasMultiFiles
        ? await buildPreviewHTML(multiFile.allFiles, false)
        : currentCode!;


      setDeployStage('deploying');
      const data = await publishSite({
        data: {
          projectId: builderProjectId,
          files: [{ path: "index.html", content: html }],
          visibility: "public",
          allowRemix,
        },
      });

      const liveUrl = `${window.location.origin}${data.url}`;
      setDeployStage('live');
      setDeployedUrl(liveUrl);
      setDeployedSubdomain(data.slug);
      setPublishedFingerprint(currentFingerprint);
      trackEvent('deploy_completed', { subdomain: data.slug });
      setShowDeployGlow(true);
      setTimeout(() => setShowDeployGlow(false), 3000);

      toast.success(
        <div className="flex flex-col gap-1">
          <span className="font-pixel font-bold text-sm">Live at /s/{data.slug}</span>
          <span className="text-xs opacity-80">Your app is published</span>
        </div>
      );
    } catch (err: any) {
      toast.error(err.message || "Publishing failed");
      setDeployStage('idle');
    } finally {
      setIsDeploying(false);
    }
  };


  const handleIntegration = (prompt: string) => {
    generate(prompt);
    setShowIntegrations(false);
  };

  const [architectPrompt, setArchitectPrompt] = useState('');
  
  const handleArchitectToggle = () => {
    const newMode = mode === 'architect' ? 'free' : 'architect';
    setMode(newMode);
    
    if (newMode === 'architect') {
      toast.success("🧭 Architect Mode activated! I'll ask detailed questions and plan before building.");
    } else {
      toast.success("⚡ Free Mode activated! Quick builds from your descriptions.");
    }
  };

  const iframeWidth = viewMode === "mobile" ? "375px" : viewMode === "tablet" ? "768px" : "100%";
  // Use currentCode for preview, it gets updated when build completes or recovers
  const previewCode = currentCode;

  // Debug logging for blank screen issues
  useEffect(() => {
    console.log("🔍 Preview State Debug:", {
      hasPreviewCode: !!previewCode,
      previewCodeLength: previewCode?.length || 0,
      isMultiFile,
      isMultiFileProject,
      multiFileCount: Object.keys(multiFile.allFiles).length,
      multiFileFiles: Object.keys(multiFile.allFiles),
      projectId: builderProjectId,
      showingWhat: !previewCode && !isMultiFile && !isMultiFileProject ? "empty-state" :
                   (isMultiFileProject && !isMultiFile) || (isMultiFile && Object.keys(multiFile.allFiles).length === 0) ? "loading-files" :
                   isMultiFile && Object.keys(multiFile.allFiles).length > 0 ? "sandpack-preview" :
                   previewCode ? "iframe-preview" : "fallback-error"
    });
  }, [previewCode, isMultiFile, isMultiFileProject, multiFile.allFiles, builderProjectId]);

  const chatPanel = (
    <div
      ref={chatContainerRef}
      className={`flex flex-col flex-1 min-h-0 overflow-hidden bg-background relative ${
        mode === 'architect' ? 'architect-blueprint' : ''
      }`}
    >
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 space-y-3">
        {/* ALWAYS show normal chat interface - architect mode is just a toggle for enhanced prompts */}
        {/* Temporarily disabled architect components to restore core functionality */}
        {false && mode === 'architect' && architectPhase === 'requirements' && (
          <RequirementsGathering
            projectType="general"
            initialPrompt={architectPrompt}
            onComplete={(reqs, brief) => {
              setRequirements(reqs);
              setProjectPlan(brief);
              setArchitectPhase('planning');
            }}
            onBack={() => {
              setMode('free');
              setArchitectPhase('requirements');
            }}
          />
        )}
          <>
            {messages.length === 0 && !isGenerating && (
              <div className="flex flex-col items-center justify-center h-full text-center px-6 max-w-lg mx-auto">
                <PixelMascot size="md" mood="waving" className="mb-4 md:mb-6" />
                <h3 className="font-pixel text-xl md:text-2xl font-bold text-foreground mb-2">
                  {mode === 'architect' ? "Hey! I'm Summon, your architect." : "Hey! I'm Summon, your builder."}
                </h3>
                <p className="text-sm md:text-base text-muted-foreground mb-2 max-w-xs">
                  {mode === 'architect' 
                    ? <>Tell me your vision and I'll plan it out professionally before building. <PixelCompass size={14} /></>
                    : <>What are we making today? Drop me a description and I'll get to work. <PixelLightning size={14} /></>
                  }
                </p>
                <p className="text-xs text-muted-foreground/50 mb-6">
                  {mode === 'architect'
                    ? "I'll ask clarifying questions, create a detailed plan, then build with streaming commentary."
                    : "Pro tip: the more detail you give me, the better the first build."
                  }
                </p>
                <div className="grid grid-cols-2 gap-2.5 w-full max-w-sm">
                  {quickPrompts.map((qp) => (
                    <LockedAction key={qp} label="Building with AI" className="w-full">
                    <button
                      onClick={() => generate(qp)}
                      className="text-sm px-4 py-3 rounded-xl border border-border bg-card hover:bg-accent hover:text-accent-foreground transition-colors text-foreground"
                    >
                      {qp}
                    </button>
                    </LockedAction>
                  ))}
                </div>
              </div>
            )}

        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className={
              msg.role === "user"
                ? "flex justify-end"
                : msg.role === "system"
                ? "flex justify-center"
                : "flex justify-start"
            }
          >
            <div className="max-w-[85%]">
              <div
                className={`rounded-2xl px-4 py-2.5 text-sm ${
                  msg.role === "user"
                    ? "bg-accent text-accent-foreground whitespace-pre-wrap"
                    : msg.role === "system"
                    ? "bg-destructive/10 text-destructive text-xs whitespace-pre-wrap"
                    : "bg-card border border-border text-foreground prose prose-sm prose-invert max-w-none [&_p]:my-1 [&_ul]:my-1 [&_ol]:my-1 [&_li]:my-0.5 [&_strong]:text-accent [&_h1]:text-base [&_h2]:text-sm [&_h3]:text-sm [&_code]:text-xs [&_code]:bg-secondary [&_code]:px-1 [&_code]:rounded"
                }`}
              >
                {msg.role === "assistant" ? (
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                ) : (
                  msg.content
                )}
              </div>
              {/* Timestamp + undo */}
              <div className={`flex items-center gap-2 mt-1 text-[10px] text-muted-foreground/50 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                {msg.timestamp && (
                  <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                )}
                {msg.codeSnapshot !== undefined && (
                  <button
                    onClick={() => undoToMessage(msg.id)}
                    className="flex items-center gap-0.5 hover:text-accent transition-colors"
                    title="Revert to before this change"
                  >
                    <Undo2 className="w-3 h-3" /> undo
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        ))}

        {isGenerating && (
          <StreamingFeedback
            streamingText={streamingText}
            isGenerating={isGenerating}
            mode={mode}
            isAwaitingPlanApproval={isAwaitingPlanApproval}
            isFirstBuild={messages.filter((m) => m.role === 'assistant').length === 0}
          />
        )}

        {/* "Build It" button for conversational architect mode */}
        {mode === 'architect' && isReadyToBuild && !isGenerating && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center gap-2 py-4"
          >
            {buildSummary && (
              <p className="text-xs text-muted-foreground text-center max-w-xs px-4">
                {buildSummary}
              </p>
            )}
            <Button
              onClick={() => {
                approvePlan();
              }}
              className="bg-accent text-white hover:opacity-90 px-8 py-3 text-lg font-pixel rounded-xl shadow-lg shadow-accent/30"
            >
              <PixelLightning size={18} white />
              <span className="ml-2">Build It!</span>
            </Button>
          </motion.div>
        )}

        {/* Legacy Plan Display, only show if somehow currentPlan is set (backward compat) */}
        {mode === 'architect' && currentPlan && !isReadyToBuild && (
          <PlanDisplay
            plan={currentPlan}
            onApprove={approvePlan}
            onRevise={revisePlan}
            isBuilding={isAwaitingPlanApproval && isGenerating}
          />
        )}

            <div ref={chatEndRef} />
          </>
      </div>

      {/* Input, anchored to bottom */}
      <div ref={chatInputRef} className="p-3 border-t border-border shrink-0">
        {/* Architect + Power-ups toggles - above input */}
        <div className="flex items-center gap-2 pb-2">
          <button
            onClick={handleArchitectToggle}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium transition-all border min-h-[36px] ${
              mode === 'architect'
                ? 'bg-orange-500 text-white border-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.25)]'
                : 'bg-secondary text-muted-foreground border-border hover:text-foreground hover:border-foreground/30'
            }`}
          >
            <PixelCompass size={12} white={mode === 'architect'} muted={mode !== 'architect'} /> Architect
          </button>
          <button
            onClick={() => { setShowDatabase(!showDatabase); if (showIntegrations) setShowIntegrations(false); }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium transition-all border min-h-[36px] ${
              showDatabase
                ? 'bg-green-500 text-white border-green-500 shadow-[0_0_8px_rgba(34,197,94,0.25)]'
                : projectDatabase?.status === 'ready'
                  ? 'bg-green-500/10 text-green-400 border-green-500/30 hover:bg-green-500/20'
                  : 'bg-secondary text-muted-foreground border-border hover:text-foreground hover:border-foreground/30'
            }`}
          >
            <Database className="w-3 h-3" /> {projectDatabase?.status === 'ready' ? 'DB' : 'Database'}
          </button>
          <button
            onClick={() => { setShowIntegrations(!showIntegrations); if (showDatabase) setShowDatabase(false); }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium transition-all border min-h-[36px] ${
              showIntegrations
                ? 'bg-purple-500 text-white border-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.25)]'
                : 'bg-secondary text-muted-foreground border-border hover:text-foreground hover:border-foreground/30'
            }`}
          >
            <Zap className="w-3 h-3" /> Power-ups
          </button>
          {/* Model selector */}
          <ModelSelector
            value={modelTier}
            onChange={setModelTier}
            locked={!creditBalance && (subscription?.plan ?? 'free') === 'free'}
          />
        </div>
        {/* Attachment previews */}
        {attachments.length > 0 && (
          <div className="flex gap-2 px-2 pb-1 overflow-x-auto">
            {attachments.map((att, i) => (
              <div key={i} className="relative group shrink-0">
                <img
                  src={`data:${att.mediaType};base64,${att.base64}`}
                  alt={att.name}
                  className="w-14 h-14 rounded-lg object-cover border border-border"
                />
                <button
                  onClick={() => {
                    const next = attachments.filter((_, idx) => idx !== i);
                    setAttachments(next);
                    (window as any).__summonImage = next[0] || undefined;
                    if (!next.length) delete (window as any).__summonImage;
                  }}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity md:opacity-0 opacity-100"
                  title="Remove"
                >×</button>
                <span className="absolute bottom-0 left-0 right-0 bg-black/60 text-[9px] text-white text-center truncate rounded-b-lg px-0.5">{att.name.length > 10 ? att.name.slice(0, 8) + '…' : att.name}</span>
              </div>
            ))}
          </div>
        )}
        <div className="flex gap-2 items-end">
          <button
            onClick={() => {
              const fileInput = document.createElement('input');
              fileInput.type = 'file';
              fileInput.accept = 'image/*';
              fileInput.multiple = true;
              fileInput.onchange = async (e) => {
                const files = Array.from((e.target as HTMLInputElement).files || []);
                if (!files.length) return;
                const maxTotal = 5;
                const remaining = maxTotal - attachments.length;
                if (remaining <= 0) {
                  toast.error("Max 5 attachments");
                  return;
                }
                const toProcess = files.slice(0, remaining);
                for (const file of toProcess) {
                  if (file.size > 5 * 1024 * 1024) {
                    toast.error(`${file.name} too large, max 5MB`);
                    continue;
                  }
                  const base64 = await new Promise<string>((resolve) => {
                    const reader = new FileReader();
                    reader.onload = () => resolve((reader.result as string).split(",")[1]!);
                    reader.readAsDataURL(file);
                  });
                  const mediaType = file.type || 'image/jpeg';
                  const newAtt = { base64, mediaType, name: file.name };
                  setAttachments(prev => {
                    const updated = [...prev, newAtt];
                    // Keep first image as __summonImage for backward compat
                    (window as any).__summonImage = updated[0];
                    return updated;
                  });
                }
                toast.success(`📸 ${toProcess.length} image${toProcess.length > 1 ? 's' : ''} attached`);
              };
              fileInput.click();
            }}
            className="flex shrink-0 items-center justify-center w-9 h-9 rounded-full border border-border bg-secondary text-muted-foreground hover:text-orange-500 hover:border-orange-500 transition-colors"
            title="Attach images"
          >
            <ImageIcon className="w-4 h-4" />
          </button>
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={mode === 'architect' ? "Describe your vision in detail..." : "Describe what to build..."}
            rows={1}
            autoFocus
            className="flex-1 resize-none rounded-xl border border-border bg-card px-4 py-3 text-base focus:outline-hidden focus:ring-2 focus:ring-accent/50 min-h-[44px]"
          />
          {isGenerating ? (
            <Button size="icon" variant="destructive" className="rounded-full shrink-0" onClick={stopGenerating}>
              <Square className="w-4 h-4" />
            </Button>
          ) : (
            <LockedAction label="Building with AI">
              <Button
                size="icon"
                className={`rounded-full shrink-0 hover:opacity-90 ${
                  mode === 'architect'
                    ? 'bg-orange-500 text-white'
                    : 'bg-accent text-accent-foreground'
                }`}
                onClick={handleSend}
                disabled={!input.trim()}
              >
                <Send className="w-4 h-4" />
              </Button>
            </LockedAction>
          )}
        </div>
        {/* Choice chips below input */}
        {(() => {
          const lastMsg = messages[messages.length - 1];
          if (lastMsg?.role === 'assistant' && lastMsg.choices && lastMsg.choices.length > 0 && !isGenerating) {
            return (
              <ChoiceBubbles
                choices={lastMsg.choices}
                visible={true}
                onSelect={(choice) => {
                  setInput(choice);
                  textareaRef.current?.focus();
                }}
              />
            );
          }
          return null;
        })()}
      </div>
    </div>
  );

  const previewPanel = (
    <div className="flex flex-col flex-1 min-h-0 overflow-hidden bg-secondary">
      {/* Toolbar */}
      <div className="h-11 border-b border-border bg-card flex items-center justify-between px-3 shrink-0">
        <div className="flex items-center gap-1">
          <Button size="icon" variant="ghost" className="h-7 w-7 hidden md:inline-flex" onClick={() => setChatCollapsed(prev => !prev)} title={chatCollapsed ? "Show chat" : "Hide chat"}>
            {chatCollapsed ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="13 17 18 12 13 7"/><polyline points="6 17 11 12 6 7"/></svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="11 17 6 12 11 7"/><polyline points="18 17 13 12 18 7"/></svg>
            )}
          </Button>
          <Button size="icon" variant={showFileTree ? "default" : "ghost"} className="h-7 w-7 hidden md:inline-flex" onClick={() => setShowFileTree(prev => !prev)} title="File tree">
            <FolderTree className="w-3.5 h-3.5" />
          </Button>
          <div className="w-px h-5 bg-border mx-0.5 hidden md:block" />
          <Button size="icon" variant={viewMode === "desktop" ? "default" : "ghost"} className="h-7 w-7 hidden md:inline-flex" onClick={() => setViewMode("desktop")}>
            <Monitor className="w-3.5 h-3.5" />
          </Button>
          <Button size="icon" variant={viewMode === "tablet" ? "default" : "ghost"} className="h-7 w-7 hidden md:inline-flex" onClick={() => setViewMode("tablet")}>
            <Tablet className="w-3.5 h-3.5" />
          </Button>
          <Button size="icon" variant={viewMode === "mobile" ? "default" : "ghost"} className="h-7 w-7 hidden md:inline-flex" onClick={() => setViewMode("mobile")}>
            <Smartphone className="w-3.5 h-3.5" />
          </Button>
          <div className="w-px h-5 bg-border mx-1 hidden md:block" />
          <Button size="icon" variant={showCode ? "default" : "ghost"} className="h-7 w-7 hidden md:inline-flex" onClick={() => setShowCode(!showCode)}>
            <Code className="w-3.5 h-3.5" />
          </Button>
          <div className="w-px h-5 bg-border mx-1 hidden md:block" />
          <Button size="icon" variant="ghost" className="h-7 w-7 relative" onClick={undo} disabled={undoCount === 0} title="Undo">
            <Undo2 className="w-3.5 h-3.5" />
            {undoCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-accent text-accent-foreground text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center">{undoCount}</span>
            )}
          </Button>
          <Button size="icon" variant="ghost" className="h-7 w-7" onClick={redo} disabled={redoCount === 0} title="Redo">
            <Redo2 className="w-3.5 h-3.5" />
          </Button>
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            className="h-7 text-xs gap-1 hidden lg:inline-flex bg-accent text-accent-foreground hover:opacity-90"
            onClick={handleSummon}
            title="Get a vetted human developer into this project"
          >
            <PixelLightning size={12} white /> Summon a Dev
          </Button>
          <div className="w-px h-5 bg-border mx-0.5 hidden lg:block" />


          <Button size="sm" variant="ghost" className="h-7 text-xs gap-1" 
            disabled={!currentCode && !(isMultiFile && Object.keys(multiFile.allFiles).length > 0)}
            onClick={async () => {
              try {
                let htmlContent: string;
                if (isMultiFile && Object.keys(multiFile.allFiles).length > 0) {
                  const files = multiFile.allFiles;
                  const singleHtml = files["index.html"] || files["/index.html"];
                  const hasReact = Object.keys(files).some((f) => /\.(tsx|jsx)$/.test(f));
                  htmlContent = hasReact
                    ? await buildPreviewHTML(files, false)
                    : singleHtml || (await buildPreviewHTML(files, false));

                } else if (currentCode) {
                  htmlContent = currentCode;
                } else {
                  return;
                }

                const blob = new Blob([htmlContent], { type: "text/html" });
                const url = URL.createObjectURL(blob);
                const w = window.open(url, "_blank");
                if (!w) {
                  toast.error("Popup blocked, allow popups to open the preview.");
                }
                setTimeout(() => URL.revokeObjectURL(url), 60000);
              } catch (error) {
                console.error("Preview error:", error);
                if (deployedUrl) {
                  window.open(deployedUrl, "_blank");
                } else {
                  toast.error("Preview failed. Try deploying first!");
                }
              }
            }}>
            <ExternalLink className="w-3 h-3" /> Preview
          </Button>
          <Button size="sm" variant="ghost" className="h-7 text-xs gap-1" onClick={handleDownload} 
            disabled={!currentCode && !(isMultiFile && Object.keys(multiFile.allFiles).length > 0)}>
            <Download className="w-3 h-3" /> <span className="hidden sm:inline">Download</span>
          </Button>
          <Button size="sm" variant="ghost" className="h-7 text-xs gap-1" onClick={() => setShowGitHubModal(true)} 
            disabled={!currentCode && !(isMultiFile && Object.keys(multiFile.allFiles).length > 0)}>
            <Github className="w-3 h-3" /> <span className="hidden sm:inline">GitHub</span>
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className={`h-7 text-xs gap-1 ${allowRemix ? "text-accent" : "text-muted-foreground"}`}
            onClick={() => setAllowRemix((v) => !v)}
            title="Let others copy this project from the public gallery"
          >
            <Copy className="w-3 h-3" />
            <span className="hidden sm:inline">{allowRemix ? "Remix on" : "Remix off"}</span>
          </Button>
          {deployedUrl ? (
            <div className={`flex items-center gap-1 ${showDeployGlow ? 'animate-pulse' : ''}`}>
              <span className="hidden lg:inline text-xs text-emerald-500 font-pixel truncate max-w-[180px]">
                /s/{deployedSubdomain}
              </span>

              <Button
                size="sm"
                variant="ghost"
                className="h-7 text-xs gap-1 text-emerald-500"
                onClick={() => {
                  navigator.clipboard.writeText(deployedUrl);
                  setCopied(true);
                  toast.success("URL copied!");
                  setTimeout(() => setCopied(false), 2000);
                }}
              >
                {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-7 text-xs gap-1 text-emerald-500"
                onClick={() => window.open(deployedUrl, '_blank')}
              >
                <ExternalLink className="w-3 h-3" />
              </Button>
              <Button
                size="sm"
                className="h-7 text-xs gap-1 bg-accent text-accent-foreground hover:opacity-90 relative overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={handleDeploy}
                disabled={isDeploying || !hasUnpublishedChanges}
                title={hasUnpublishedChanges ? "New build available to publish" : "Latest version published"}
              >
                {isDeploying ? (
                  <>
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                      animate={{ x: ["-100%", "200%"] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    />
                    <Rocket className="w-3 h-3 animate-bounce" />
                    <span className="hidden sm:inline">
                      {deployStage === 'uploading' ? 'Uploading...' : 'Publishing...'}
                    </span>
                  </>
                ) : hasUnpublishedChanges ? (
                  <>
                    <Rocket className="w-3 h-3" />
                    <span className="hidden sm:inline">Publish update</span>
                  </>
                ) : (
                  <>
                    <Check className="w-3 h-3" />
                    <span className="hidden sm:inline">Latest version published</span>
                  </>
                )}
              </Button>
            </div>
          ) : (
            <Button
              size="sm"
              className="h-7 text-xs gap-1 bg-accent text-accent-foreground hover:opacity-90 relative overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handleDeploy}
              disabled={isDeploying || !hasUnpublishedChanges}
              title={hasUnpublishedChanges ? "New build available to publish" : "Latest version published"}
            >
              {isDeploying ? (
                <>
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                    animate={{ x: ["-100%", "200%"] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  />
                  <Rocket className="w-3 h-3 animate-bounce" />
                  <span className="hidden sm:inline">
                    {deployStage === 'uploading' ? 'Uploading...' : 'Publishing...'}
                  </span>
                </>
              ) : (
                <>
                  <Rocket className="w-3 h-3" />
                  <span className="hidden sm:inline">Publish</span>
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Preview area */}
      <div className="flex-1 min-h-0 flex items-stretch justify-center p-2 md:p-4 overflow-hidden w-full min-w-0" style={{ maxWidth: '100%' }}>
        {!previewCode && !isMultiFile && !isMultiFileProject ? (
          // Brand new project or empty project
          <div className="flex flex-col items-center justify-center h-full text-center px-6">
            <PixelMascot size="lg" mood="happy" className="mb-4 opacity-50" />
            <p className="text-muted-foreground text-sm max-w-xs break-words text-center">
              {mode === 'architect'
                ? <>Summon will guide you through each phase, your preview will appear here</>
                : <>Tell Summon what to build and your app will appear here <PixelLightning size={14} /></>}
            </p>
          </div>
        ) : (isMultiFileProject && !isMultiFile) || (isMultiFile && Object.keys(multiFile.allFiles).length === 0) ? (
          // Multi-file project but files not loaded yet - show loading instead of blank
          <div className="flex flex-col items-center justify-center h-full text-center px-6">
            <PixelMascot size="lg" mood="happy" className="mb-4 opacity-50" />
            <p className="text-muted-foreground text-sm">Loading project files...</p>
          </div>
        ) : (mobilePanel === "code" || (showCode && mobilePanel !== "preview")) ? (
          <div className="w-full h-full">
            {isGenerating && streamingText && !(mode === 'architect' && !isAwaitingPlanApproval) ? (
              <StreamingCodeView streamingText={streamingText} />
            ) : isMultiFile ? (
              <MultiFileEditor
                tabs={multiFile.tabs}
                activeTab={multiFile.activeFile}
                fileContent={multiFile.activeFileContent}
                onSelectTab={multiFile.selectFile}
                onCloseTab={multiFile.closeTab}
                onChange={multiFile.updateFileContent}
              />
            ) : (
              <CodeEditor value={previewCode || ""} onChange={setCurrentCode} />
            )}
          </div>
        ) : isMultiFile && Object.keys(multiFile.allFiles).length > 0 ? (
          <div className="w-full h-full rounded-xl overflow-hidden">
            <IframePreview
              files={multiFile.allFiles}
              framework={framework as "html" | "react-vite"}
              isGenerating={isGenerating}
              hasDatabase={projectDatabase?.status === 'ready'}
            />
          </div>
        ) : previewCode ? (
          <div
            className="bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300 relative min-w-0"
            style={{ width: iframeWidth, height: "100%", maxWidth: "100%" }}
          >
            <iframe
              key={previewCode ? previewCode.length : 0}
              srcDoc={previewCode ? previewCode.replace('</head>', '<meta name="viewport" content="width=device-width, initial-scale=1.0"></head>') : ''}
              sandbox="allow-scripts allow-forms"
              className="border-0"
              style={{ width: '100%', height: '100%' }}
              title="Preview"
            />
            {isGenerating && previewCode && (
              <>
                <div className="absolute top-0 left-0 right-0 h-1 bg-accent/20 overflow-hidden z-10">
                  <motion.div
                    className="h-full bg-accent"
                    initial={{ x: "-100%" }}
                    animate={{ x: "100%" }}
                    transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
                    style={{ width: "40%" }}
                  />
                </div>
                <div className="absolute top-3 right-3 z-10 bg-black/60 text-white text-xs px-3 py-1.5 rounded-full flex items-center gap-2 backdrop-blur-xs">
                  <span className="inline-flex gap-0.5">
                    <span className="w-1.5 h-1.5 bg-accent rounded-xs animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-1.5 h-1.5 bg-accent rounded-xs animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-1.5 h-1.5 bg-accent rounded-xs animate-bounce" style={{ animationDelay: "300ms" }} />
                  </span>
                  Updating...
                </div>
              </>
            )}
          </div>
        ) : (
          // Final fallback for edge cases - should rarely hit this
          <div className="flex flex-col items-center justify-center h-full text-center px-6">
            <PixelMascot size="lg" mood="confused" className="mb-4 opacity-50" />
            <p className="text-muted-foreground text-sm mb-2">Something went wrong with the preview</p>
            <Button size="sm" variant="outline" onClick={() => window.location.reload()}>
              Refresh Page
            </Button>
          </div>
        )}
      </div>
    </div>
  );

  console.log("🔍 Builder about to render, state:", { 
    projectId: builderProjectId, 
    isMultiFile, 
    isMultiFileProject,
    hasMessages: messages.length > 0,
    hasCode: !!currentCode,
    user: !!user
  });

  if (!user) {
    console.log("❌ No user - this should be caught by ProtectedRoute");
    return <div>Loading...</div>;
  }

  try {
    return (
      <div className="flex flex-col flex-1 min-h-0 bg-background overflow-hidden">
      {/* Top bar */}
      <div className="h-12 border-b border-border flex items-center justify-between px-3 md:px-4 bg-card shrink-0 overflow-hidden">
        <div className="flex items-center gap-2 min-w-0 shrink-0">
          <span className="font-logo text-base md:text-lg font-bold text-foreground whitespace-nowrap">SUMMON</span>
          {isRenaming ? (
            <input
              autoFocus
              className="text-xs bg-secondary border border-border rounded-[0.25rem] px-2 py-0.5 text-foreground w-40 focus:outline-hidden focus:ring-1 focus:ring-accent"
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              onBlur={() => {
                if (renameValue.trim()) renameProject(renameValue.trim());
                setIsRenaming(false);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  if (renameValue.trim()) renameProject(renameValue.trim());
                  setIsRenaming(false);
                }
                if (e.key === 'Escape') setIsRenaming(false);
              }}
            />
          ) : projectName ? (
            <span className="text-xs text-muted-foreground hidden sm:inline truncate flex items-center gap-1">
              {projectName}
              <span className="ml-2 text-[10px] font-normal text-muted-foreground align-middle">
                {autoSave.status === "saving" ? "Saving…" : autoSave.status === "saved" ? "Saved" : autoSave.status === "error" ? "Save failed" : ""}
              </span>
              <button
                onClick={() => { setRenameValue(projectName); setIsRenaming(true); }}
                className="text-muted-foreground hover:text-foreground transition-colors"
                title="Rename project"
              >
                <Pencil className="w-3 h-3" />
              </button>
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            className="h-7 text-xs gap-1 bg-accent text-accent-foreground hover:opacity-90"
            onClick={handleSummon}
            title="Get a vetted human developer into this project"
          >
            <PixelLightning size={12} white /> <span className="hidden sm:inline">Summon a Dev</span><span className="sm:hidden">Summon</span>
          </Button>

          <Button size="sm" variant="ghost" onClick={() => {
            resetChat();
            setIsMultiFile(false);
            setShowFileTree(false);
            setFramework("react-vite");
            multiFile.setAllFiles({});
            setSearchParams({ new: "1" }, { replace: true });
          }} className="text-xs gap-1" title="New Project">
            <Plus className="w-3.5 h-3.5" /> <span className="hidden sm:inline">New</span>
          </Button>
        </div>

      </div>

      {/* Architect Phase Stepper - shows in architect mode */}
      {/* Temporarily disabled architect progress */}
      {false && mode === 'architect' && (
        <ArchitectProgress phases={[]} />
      )}

      {/* Active session banner */}
      {activeSession && (
        <a
          href={`/session/${activeSession.id}`}
          className="flex items-center justify-between px-4 py-2 bg-accent/10 border-b border-accent/20 hover:bg-accent/15 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            <span className="text-xs font-bold text-accent">Live Session Active</span>
            <span className="text-xs text-muted-foreground">- Your dev is working</span>
          </div>
          <span className="text-xs font-bold text-accent">Join →</span>
        </a>
      )}

      {/* Mobile tab bar, with sliding indicator */}
      <div className="md:hidden relative border-b border-border bg-card shrink-0">
        <div className="flex items-center">
          {([
            { key: "chat" as MobilePanel, label: "Chat" },
            ...(isMultiFile ? [{ key: "files" as MobilePanel, label: "Files" }] : []),
            { key: "preview" as MobilePanel, label: "Preview" },
            { key: "code" as MobilePanel, label: "Code" },
          ]).map(tab => (
            <button
              key={tab.key}
              onClick={() => setMobilePanel(tab.key)}
              className={`flex-1 py-2.5 text-xs font-medium transition-colors duration-200 min-h-[44px] ${
                mobilePanel === tab.key ? "text-accent" : "text-muted-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        {/* Sliding accent indicator */}
        {(() => {
          const tabs: MobilePanel[] = isMultiFile ? ["chat", "files", "preview", "code"] : ["chat", "preview", "code"];
          const idx = tabs.indexOf(mobilePanel);
          const pct = 100 / tabs.length;
          return (
            <div 
              className="absolute bottom-0 h-[2px] bg-accent transition-all duration-300 ease-out"
              style={{ width: `${pct}%`, left: `${idx * pct}%` }}
            />
          );
        })()}
      </div>

      {/* Desktop: side by side. Mobile: single panel */}
      <div className="flex flex-1 overflow-hidden">
        {/* Desktop layout */}
        <div className="hidden md:flex flex-1 overflow-hidden">
          <AnimatePresence>
            {showIntegrations && (
              <div className="w-[220px] shrink-0">
                <IntegrationsPanel
                  onSelectIntegration={handleIntegration}
                  onClose={() => setShowIntegrations(false)}
                />
              </div>
            )}
          </AnimatePresence>
          <AnimatePresence>
            {showDatabase && (
              <div className="w-[260px] shrink-0">
                <DatabasePanel
                  projectId={builderProjectId}
                  projectName={projectName}
                  onClose={() => setShowDatabase(false)}
                />
              </div>
            )}
          </AnimatePresence>
          <AnimatePresence initial={false}>
            {!chatCollapsed && (
              <motion.div
                initial={{ width: 0, opacity: 0 }}
                animate={{
                  width: (messages.length === 0 && !previewCode && !isMultiFile && !isMultiFileProject) ? "100%" : "40%",
                  opacity: 1,
                }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="min-w-[320px] border-r border-border flex flex-col overflow-hidden"
              >
                {chatPanel}
              </motion.div>
            )}
          </AnimatePresence>
          <AnimatePresence initial={false}>
            {showFileTree && (
              <motion.div
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 200, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="shrink-0 overflow-hidden"
              >
                <FileTree
                  tree={multiFile.fileTree}
                  activeFile={multiFile.activeFile}
                  dirtyFiles={multiFile.dirtyFiles}
                  onSelectFile={(path) => {
                    multiFile.selectFile(path);
                    setShowCode(true);
                  }}
                  onNewFile={multiFile.createNewFile}
                  onRenameFile={multiFile.renameFile}
                  onDeleteFile={multiFile.deleteFile}
                  streamingFile={multiFile.streamingFile}
                />
              </motion.div>
            )}
          </AnimatePresence>
          {/* Hide the preview panel entirely until there's something to show, keeps focus on the prompt */}
          {(messages.length > 0 || previewCode || isMultiFile || isMultiFileProject) && (
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
              {previewPanel}
            </div>
          )}
        </div>

        {/* Mobile layout, swipeable panels */}
        <div 
          className="md:hidden flex-1 flex flex-col overflow-hidden"
          onTouchStart={(e) => {
            const touch = e.touches[0]!;
            (e.currentTarget as any).__swipeX = touch.clientX;
            (e.currentTarget as any).__swipeY = touch.clientY;
          }}
          onTouchEnd={(e) => {
            const startX = (e.currentTarget as any).__swipeX;
            const startY = (e.currentTarget as any).__swipeY;
            if (!startX) return;
            const touch = e.changedTouches[0]!;
            const dx = touch.clientX - startX;
            const dy = touch.clientY - startY;
            // Only swipe if horizontal movement > vertical and > 50px
            if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) {
              const panels: MobilePanel[] = ["chat", "preview", "code"];
              const idx = panels.indexOf(mobilePanel);
              if (dx < 0 && idx < 2) setMobilePanel(panels[idx + 1]!); // swipe left → next
              if (dx > 0 && idx > 0) setMobilePanel(panels[idx - 1]!); // swipe right → prev
            }
          }}
        >
          {/* Keep all panels mounted to preserve scroll position & state */}
          <div className={mobilePanel === "chat" ? "flex-1 flex flex-col min-h-0" : "hidden"}>
            {chatPanel}
          </div>
          <div className={mobilePanel === "files" ? "flex-1 flex flex-col min-h-0" : "hidden"}>
            <FileTree
              tree={multiFile.fileTree}
              activeFile={multiFile.activeFile}
              dirtyFiles={multiFile.dirtyFiles}
              onSelectFile={(path) => {
                multiFile.selectFile(path);
                setMobilePanel("code");
              }}
              onNewFile={multiFile.createNewFile}
              onRenameFile={multiFile.renameFile}
              onDeleteFile={multiFile.deleteFile}
              streamingFile={multiFile.streamingFile}
            />
          </div>
          <div className={(mobilePanel === "preview" || mobilePanel === "code") ? "flex-1 flex flex-col min-h-0" : "hidden"}>
            {previewPanel}
          </div>
        </div>
      </div>

      {/* Summon a Dev, floating fallback for small screens only */}
      <SummonFab onSummon={handleSummon} />


      {/* Mobile integrations slide-over */}
      <AnimatePresence>
        {showIntegrations && (
          <div className="md:hidden fixed inset-0 z-[80]">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40"
              onClick={() => setShowIntegrations(false)}
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="absolute top-0 left-0 bottom-0 w-[280px] z-[1]"
            >
              <IntegrationsPanel
                onSelectIntegration={handleIntegration}
                onClose={() => setShowIntegrations(false)}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>


      {/* Summon Modal */}
      {showSummonModal && (
        <SummonModal
          onClose={() => setShowSummonModal(false)}
          projectId={builderProjectId}
          onOpenChat={(id) => setChatHelpRequestId(id)}
        />
      )}

      {/* Dev Chat slide-over */}
      <AnimatePresence>
        {chatHelpRequestId && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[70] bg-black/30 md:bg-transparent"
              onClick={() => setChatHelpRequestId(null)}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed top-0 right-0 bottom-0 w-full md:w-[380px] z-[71] bg-background border-l border-border shadow-2xl"
            >
              <DevChat
                helpRequestId={chatHelpRequestId}
                onClose={() => setChatHelpRequestId(null)}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <GitHubPushModal
        open={showGitHubModal}
        onClose={() => setShowGitHubModal(false)}
        files={isMultiFile && multiFile.allFiles ? multiFile.allFiles : currentCode ? { "index.html": currentCode } : {}}
        projectName={projectName || "summon-app"}
      />

      <style>{`
        .architect-blueprint {
          background-image:
            linear-gradient(rgba(249, 115, 22, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(249, 115, 22, 0.03) 1px, transparent 1px);
          background-size: 20px 20px;
        }
      `}</style>
    </div>
  );
  } catch (error) {
    console.error("❌ Error rendering Builder component:", error);
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center px-6">
        <div className="text-6xl mb-4">🟧❌</div>
        <h2 className="font-pixel text-xl mb-2">Builder Error</h2>
        <p className="text-sm text-muted-foreground mb-4">Something went wrong rendering the builder</p>
        <Button onClick={() => window.location.reload()}>Reload Page</Button>
        <pre className="text-xs mt-4 p-2 bg-secondary rounded-[0.25rem] max-w-md overflow-auto">
          {String(error)}
        </pre>
      </div>
    );
  }
}
