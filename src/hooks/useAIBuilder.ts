import { useState, useRef, useCallback, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import type { DesignConfig } from "@/lib/designPresets";
import { playSubmitSound, playPlanSound, playCompleteSound, playErrorSound } from "@/lib/sounds";
import * as Sentry from "@sentry/react";
import { trackEvent } from "@/lib/analytics";
import { callBuilderEngine } from "@/lib/builderEngine";

// ---------------------------------------------------------------------------
// Auto-chaining helpers, detect missing imports and drive phased builds
// ---------------------------------------------------------------------------

const MAX_CHAIN_PHASES = 5;

/** Scan all files for imports that reference paths with no corresponding file */
function detectMissingImports(files: Record<string, string>): string[] {
  const existingPaths = new Set(Object.keys(files));
  const missing = new Set<string>();

  console.log('🔍 Scanning for missing imports in', Object.keys(files).length, 'files');
  console.log('📁 Existing files:', Array.from(existingPaths));

  for (const [filePath, content] of Object.entries(files)) {
    // Match: import ... from './path' or import ... from '../path' (relative imports only)
    const importRegex = /from\s+['"](\.[^'"]+)['"]/g;
    let m: RegExpExecArray | null;
    while ((m = importRegex.exec(content)) !== null) {
      const raw = m[1]!;
      // Resolve relative to the importing file's directory
      const dir = filePath.substring(0, filePath.lastIndexOf("/"));
      const resolved = resolveRelative(dir, raw);
      
      // Try with common extensions in order of preference
      const candidates = [
        resolved,
        resolved + ".tsx",
        resolved + ".ts",
        resolved + ".jsx", 
        resolved + ".js",
        resolved + "/index.tsx",
        resolved + "/index.ts",
        resolved + "/index.jsx",
        resolved + "/index.js"
      ];
      
      const found = candidates.find(c => existingPaths.has(c));
      
      if (!found) {
        // Store the most likely path based on context
        let guessed = resolved + ".ts"; // default
        
        if (resolved.includes("/components/") || resolved.includes("/pages/") || 
            resolved.includes("Component") || resolved.includes("Page")) {
          guessed = resolved + ".tsx";
        } else if (resolved.includes("/lib/") || resolved.includes("/utils/") || 
                   resolved.includes("/hooks/") || resolved.includes("/types/")) {
          guessed = resolved + ".ts";
        }
        
        missing.add(guessed);
        console.log(`❌ Missing import: ${filePath} imports '${raw}' → resolved to '${resolved}' → guessed '${guessed}'`);
      }
    }
  }
  
  const missingList = Array.from(missing);
  if (missingList.length > 0) {
    console.log(`🚨 Found ${missingList.length} missing imports:`, missingList);
  } else {
    console.log('✅ No missing imports detected');
  }
  
  return missingList;
}

/** Simple path resolution: dir + relative → absolute-ish project path */
function resolveRelative(dir: string, rel: string): string {
  const parts = dir ? dir.split("/") : [];
  for (const seg of rel.split("/")) {
    if (seg === "..") parts.pop();
    else if (seg !== "." && seg !== "") parts.push(seg);
  }
  return parts.join("/");
}

/** Estimate whether a plan text describes a large (10+ file) project */
function planLooksLarge(planText: string): boolean {
  // Count file-like references (e.g. "HomePage.tsx", "src/pages/...")
  const fileRefs =
    (planText.match(/\b\w+\.(tsx|ts|jsx|css|json)\b/g) || []).length;
  if (fileRefs >= 10) return true;
  // Count numbered list items (often page/component lists)
  const listItems = (planText.match(/^\s*[-•\d]+[.)]\s/gm) || []).length;
  if (listItems >= 8) return true;
  // Explicit mention of many pages
  if (/(\d{2,})\s*(pages|components|files|screens)/i.test(planText))
    return true;
  return false;
}

// Frontend-side complexity detection for immediate UI feedback
function quickComplexityHint(prompt: string): { shouldUseReact: boolean; confidence: 'low' | 'medium' | 'high'; reason: string } {
  const lowerPrompt = prompt.toLowerCase();
  let score = 0;
  const triggers: string[] = [];

  // High complexity indicators
  const highComplexity = ['social platform', 'dashboard', 'marketplace', 'e-commerce', 'user accounts', 'authentication', 'real-time', 'booking system'];
  const mediumComplexity = ['platform', 'multiple pages', 'user profiles', 'search functionality', 'forms', 'api integration'];
  const complexDomains = ['grocery', 'fitness', 'finance', 'travel', 'education', 'recipe'];

  // Games should stay HTML
  const games = ['game', 'flappy', 'snake', 'tetris', 'canvas', 'arcade'];
  const simple = ['landing page', 'portfolio', 'simple site'];

  for (const keyword of highComplexity) {
    if (lowerPrompt.includes(keyword)) { score += 3; triggers.push(keyword); }
  }
  for (const keyword of mediumComplexity) {
    if (lowerPrompt.includes(keyword)) { score += 2; triggers.push(keyword); }
  }
  for (const keyword of complexDomains) {
    if (lowerPrompt.includes(keyword)) { score += 2; triggers.push(keyword); }
  }
  for (const keyword of games) {
    if (lowerPrompt.includes(keyword)) { score -= 3; triggers.push(`game:${keyword}`); }
  }
  for (const keyword of simple) {
    if (lowerPrompt.includes(keyword)) { score -= 2; triggers.push(`simple:${keyword}`); }
  }

  const shouldUseReact = score >= 4;
  const confidence = score >= 6 ? 'high' : score >= 3 ? 'medium' : 'low';
  
  let reason = '';
  if (shouldUseReact) {
    reason = `Complex app detected (${triggers.filter(t => !t.startsWith('game:') && !t.startsWith('simple:')).join(', ')}) - switching to React + Vite for professional architecture`;
  } else if (triggers.some(t => t.startsWith('game:'))) {
    reason = 'Game detected - keeping single HTML file (Canvas + vanilla JS is perfect for games)';
  } else {
    reason = 'Simple project - single HTML file is ideal';
  }

  return { shouldUseReact, confidence, reason };
}

export type BuilderMode = 'free' | 'architect';
export type ArchitectPhase = 'requirements' | 'planning' | 'design' | 'building';

function formatBuildSummary(summary: string): string {
  // New format: conversational text. SUGGESTIONS: a | b | c
  // Old format: What I built: X. What's working: Y. Try next: A | B
  
  // Try new format first
  const sugIdx = summary.indexOf('SUGGESTIONS:');
  if (sugIdx >= 0) {
    const mainText = summary.substring(0, sugIdx).trim();
    return mainText || summary;
  }
  
  // Legacy format fallback
  const parts: string[] = [];
  const builtMatch = summary.match(/What I built:\s*([^.]+\.?)/i);
  const workingMatch = summary.match(/What's working:\s*([^.]+\.?)/i);
  const missingMatch = summary.match(/What's missing:\s*([^.]+\.?)/i);

  if (builtMatch) parts.push(`🔨 ${builtMatch[1]!.trim()}`);
  if (workingMatch) parts.push(`✅ ${workingMatch[1]!.trim()}`);
  if (missingMatch) parts.push(`🚧 Missing: ${missingMatch[1]!.trim()}`);

  return parts.length > 0 ? parts.join('\n') : summary;
}

function extractNextSuggestions(summary: string): string[] | undefined {
  // New format: SUGGESTIONS: a | b | c
  const sugMatch = summary.match(/SUGGESTIONS:\s*(.+)/i);
  if (sugMatch) {
    const suggestions = sugMatch[1]!.split('|').map(s => s.trim()).filter(Boolean);
    return suggestions.length > 0 ? suggestions : undefined;
  }
  // Legacy format
  const nextMatch = summary.match(/Try next:\s*(.+)/i);
  if (!nextMatch) return undefined;
  const suggestions = nextMatch[1]!.split('|').map(s => s.trim()).filter(Boolean);
  return suggestions.length > 0 ? suggestions : undefined;
}

function extractProjectBrief(messages: Array<{role: string; content: string}>, currentBrief?: string): string | undefined {
  // After a build, extract context from conversation to form a brief
  const userMessages = messages.filter(m => m.role === 'user').map(m => m.content).join(' ');
  if (userMessages.length < 20) return currentBrief;
  
  // Simple extraction, the first user message usually describes the app
  const firstUserMsg = messages.find(m => m.role === 'user')?.content || '';
  if (!firstUserMsg) return currentBrief;
  
  // If we already have a brief, keep it and append new context
  if (currentBrief) {
    const newFeatures = messages.filter(m => m.role === 'user').slice(-3).map(m => m.content).join('. ');
    if (newFeatures.length > 10) {
      return currentBrief + ` Recent changes: ${newFeatures.substring(0, 200)}`;
    }
    return currentBrief;
  }
  
  // First time, create a brief from the initial description
  return `User's original vision: "${firstUserMsg.substring(0, 300)}"`;
}

interface Message {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  choices?: string[] | undefined;
  timestamp?: number | undefined; // epoch ms
  codeSnapshot?: string | undefined; // code state BEFORE this message's changes
}

export function useAIBuilder() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentCode, setCurrentCodeRaw] = useState("");
  const [codeHistory, setCodeHistory] = useState<string[]>([]);
  const [redoStack, setRedoStack] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const [mode, setModeState] = useState<BuilderMode>('free');
  const [architectPhase, setArchitectPhase] = useState<ArchitectPhase>('requirements');
  const [requirements, setRequirements] = useState<any[]>([]);
  const [projectPlan, setProjectPlan] = useState<string>('');
  const [currentPlan, setCurrentPlan] = useState<string | null>(null);
  const [isAwaitingPlanApproval, setIsAwaitingPlanApproval] = useState(false);
  const [isReadyToBuild, setIsReadyToBuild] = useState(false);
  const [buildSummary, setBuildSummary] = useState('');
  const [modelTier, setModelTierState] = useState<'fast' | 'standard' | 'premium' | 'kimi' | 'kimi-k3' | 'fable'>(() => {
    try {
      const saved = localStorage.getItem("summon_model_tier");
      if (saved === 'fast' || saved === 'standard' || saved === 'premium' || saved === 'kimi' || saved === 'kimi-k3' || saved === 'fable') return saved;
      return localStorage.getItem("summon_opus_mode") === "true" ? 'premium' : 'standard';
    } catch {
      return 'standard';
    }
  });
  const opusMode = modelTier === 'premium';
  
  const setMode = useCallback((newMode: BuilderMode) => {
    setModeState(newMode);
    localStorage.setItem("summon_builder_mode", newMode);
    // Reset plan state when switching modes
    if (newMode === 'free') {
      setCurrentPlan(null);
      setIsAwaitingPlanApproval(false);
      setIsReadyToBuild(false);
      setBuildSummary('');
    }
    // Persist per-project if we have one
    const pid = projectIdRef.current;
    if (pid) {
      localStorage.setItem(`summon_builder_mode_${pid}`, newMode);
    }
  }, []);

  const approvePlan = useCallback(() => {
    if (currentPlan || isReadyToBuild) {
      setIsAwaitingPlanApproval(true);
      setIsReadyToBuild(false);
      // Re-trigger generation with approved plan / conversation context
      generate("Build it! " + (buildSummary || "Build the approved plan"));
    }
  }, [currentPlan, isReadyToBuild, buildSummary]);

  const revisePlan = useCallback(() => {
    setCurrentPlan(null);
    setIsAwaitingPlanApproval(false);
    // Add a message asking for revisions
    const revisionMsg: Message = {
      id: crypto.randomUUID(),
      role: "user",
      timestamp: Date.now(),
      content: "Let me revise the plan requirements..."
    };
    setMessages(prev => [...prev, revisionMsg]);
  }, []);

  const setModelTier = useCallback((tier: 'fast' | 'standard' | 'premium' | 'kimi' | 'kimi-k3' | 'fable') => {
    setModelTierState(tier);
    try {
      localStorage.setItem("summon_model_tier", tier);
      localStorage.setItem("summon_opus_mode", tier === 'premium' ? "true" : "false");
    } catch {}

    const labels: Record<string, string> = {
      fast: "Haiku 4.5, fastest, 0.5x credits",
      standard: "Sonnet 4.6, balanced, 1x credits",
      premium: "Opus 4.5, most advanced, 3x credits",
      kimi: "Kimi K2 Thinking, Moonshot, 1x credits",
      "kimi-k3": "Kimi K3, Moonshot's newest model, 1x credits",
      fable: "Claude Fable, Anthropic's newest model, 3x credits",
    };
    toast.info(labels[tier], { duration: 2500 });
  }, []);

  const setOpusMode = useCallback((enabled: boolean) => {
    setModelTier(enabled ? 'premium' : 'standard');
  }, [setModelTier]);
  const [projectId, setProjectId] = useState<string | null>(null);
  const [projectName, setProjectName] = useState<string>("");
  const [designConfig, setDesignConfig] = useState<DesignConfig>({});
  const [projectBrief, setProjectBrief] = useState<string | undefined>(undefined);
  const [isMultiFileProject, setIsMultiFileProject] = useState<boolean>(false);
  const [queuedPrompts, setQueuedPrompts] = useState<string[]>([]);
  // Auto-chaining state
  const [chainPhase, setChainPhase] = useState(0);          // 0 = not chaining
  const [chainTotalPhases, setChainTotalPhases] = useState(0);
  const [chainMissingFiles, setChainMissingFiles] = useState<string[]>([]);
  const chainPromptRef = useRef<string>("");
  const chainPlanRef = useRef<string>("");
  const isChaining = chainPhase > 0;

  const abortRef = useRef<AbortController | null>(null);
  const projectIdRef = useRef<string | null>(null);
  const isGeneratingRef = useRef(false);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Persist messages to localStorage + Supabase (debounced)
  const saveMessages = useCallback((msgs: Message[], pid: string | null) => {
    if (!pid) return;
    // Immediate localStorage save
    try {
      localStorage.setItem(`summon_chat_${pid}`, JSON.stringify(msgs));
    } catch {}
    // Debounced Supabase save
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(async () => {
      try {
        await supabase.from('projects').update({
          chat_history: msgs.map(m => ({ id: m.id, role: m.role, content: m.content, ...(m.choices ? { choices: m.choices } : {}) })),
        } as any).eq('id', pid);
      } catch {}
    }, 1000);
  }, []);
  
  // Wrap setCurrentCode to track history
  const setCurrentCode = useCallback((newCode: string) => {
    setCurrentCodeRaw(prev => {
      if (prev && prev !== newCode) {
        setCodeHistory(h => {
          const updated = [...h, prev];
          return updated.length > 10 ? updated.slice(-10) : updated;
        });
        setRedoStack([]); // clear redo on new change
      }
      return newCode;
    });
  }, []);

  const undoCount = codeHistory.length;
  const redoCount = redoStack.length;

  const undo = useCallback(() => {
    setCodeHistory(h => {
      if (h.length === 0) return h;
      const prev = h[h.length - 1]!;
      const rest = h.slice(0, -1);
      setCurrentCodeRaw(current => {
        setRedoStack(r => {
          const updated = [...r, current];
          return updated.length > 10 ? updated.slice(-10) : updated;
        });
        return prev;
      });
      return rest;
    });
  }, []);

  const redo = useCallback(() => {
    setRedoStack(r => {
      if (r.length === 0) return r;
      const next = r[r.length - 1]!;
      const rest = r.slice(0, -1);
      setCurrentCodeRaw(current => {
        setCodeHistory(h => {
          const updated = [...h, current];
          return updated.length > 10 ? updated.slice(-10) : updated;
        });
        return next;
      });
      return rest;
    });
  }, []);

  // Keep refs in sync with state
  useEffect(() => { projectIdRef.current = projectId; }, [projectId]);
  useEffect(() => { isGeneratingRef.current = isGenerating; }, [isGenerating]);

  // Auto-save messages when they change (skip progress/generating states)
  useEffect(() => {
    if (messages.length > 0 && projectIdRef.current && !isGenerating) {
      saveMessages(messages, projectIdRef.current);
    }
  }, [messages, isGenerating, saveMessages]);

  // Generate a catchy project name from a prompt
  const generateProjectName = (prompt: string): string => {
    // Detect if prompt is or contains a URL, extract domain-based name instead
    const urlMatch = prompt.match(/https?:\/\/(?:www\.)?([a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,})/i);
    if (urlMatch) {
      const domain = urlMatch[1]!; // e.g. "firebrandbread.com"
      const domainName = domain.split(".")[0]!; // e.g. "firebrandbread"
      // Split camelCase or joined words, capitalize
      const readable = domainName.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[-_]/g, ' ');
      const capitalized = readable.charAt(0).toUpperCase() + readable.slice(1);
      const suffixes = ['Site', 'Project', 'Page', 'Build'];
      const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];
      return `${capitalized} ${suffix}`;
    }

    const stopWords = new Set(['a','an','the','to','for','and','or','but','in','on','at','of','is','it','my','me','i','we','our','that','this','with','from','by','as','be','was','are','am','will','would','could','should','can','do','does','did','have','has','had','make','build','create','design','develop','app','application','website','web','page','system','platform','tool']);
    const words = prompt.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(w => w.length > 2 && !stopWords.has(w));
    
    if (words.length === 0) return "My App";
    
    // Take top 2 keywords and create a brand name
    const keywords = words.slice(0, 2);
    const suffixes = ['Hub', 'Flow', 'Sync', 'Space', 'Deck', 'Lab', 'Base', 'Kit', 'Box', 'Nest'];
    const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];
    
    // Capitalize first letter of first keyword + suffix
    const main = keywords[0]!.charAt(0).toUpperCase() + keywords[0]!.slice(1);
    return `${main}${suffix}`;
  };

  // Auto-create project on first message
  const ensureProject = useCallback(async (firstPrompt: string) => {
    if (projectIdRef.current) return projectIdRef.current;
    if (!user) {
      console.error('ensureProject: user not authenticated');
      toast.error("You must be signed in to save projects.");
      return null;
    }
    
    const name = generateProjectName(firstPrompt);
    
    try {
      const { data, error } = await supabase
        .from('projects')
        .insert({
          owner_id: user.id,
          name: name,
          description: firstPrompt,
          status: 'active',
          tech_stack: ['HTML', 'CSS', 'JavaScript'],
        })
        .select('id')
        .single();
      
      if (error) {
        console.error('Failed to create project:', error);
        toast.error("Failed to save project: " + error.message);
        return null;
      }
      
      projectIdRef.current = data.id;
      setProjectId(data.id);
      setProjectName(name);
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      return data.id;
    } catch (err: any) {
      console.error('Project creation error:', err);
      toast.error("Failed to create project: " + (err.message || "Unknown error"));
      return null;
    }
  }, [user, queryClient]);

  // Save code to project
  const saveCodeToProject = useCallback(async (code: string, pid: string | null) => {
    if (!pid || !user) return;
    
    try {
      const { error } = await supabase
        .from('projects')
        .update({
          preview_url: `data:text/html;base64,${btoa(unescape(encodeURIComponent(code)))}`,
          latest_code: code,
          updated_at: new Date().toISOString(),
        } as any)
        .eq('id', pid);
      
      if (error) {
        console.error('Failed to save code:', error);
        toast.error("Failed to save code to project: " + error.message);
      }
    } catch (err: any) {
      console.error('Failed to save code:', err);
      toast.error("Failed to save code: " + (err.message || "Unknown error"));
    }
  }, [user]);

  // Load existing project
  const loadProject = useCallback(async (id: string) => {
    try {
      console.log("🔍 loadProject started for:", id);
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error || !data) {
        console.log("❌ loadProject failed:", error);
        if (error?.code === 'PGRST116') {
          // Row Level Security - user doesn't have access to this project
          const errorMsg: Message = {
            id: crypto.randomUUID(),
            role: "system",
            content: "🔒 Access denied: This project belongs to a different account. Please log in with the correct account or create a new project.",
          };
          setMessages([errorMsg]);
        }
        return;
      }
      
      console.log("📄 Project data:", {
        id: data.id,
        name: data.name,
        is_multi_file: data.is_multi_file,
        has_preview_url: !!data.preview_url,
        preview_url_type: data.preview_url?.substring(0, 50) + "..."
      });
      
      setProjectId(data.id);
      setProjectName(data.name);
      setIsMultiFileProject(!!data.is_multi_file);
      
      // Restore per-project mode
      const savedMode = localStorage.getItem(`summon_builder_mode_${data.id}`);
      if (savedMode === 'architect' || savedMode === 'free') {
        setModeState(savedMode);
      }
      
      if (data.preview_url?.startsWith('data:text/html;base64,')) {
        console.log("🔍 Decoding base64 preview_url for single-file project");
        const base64 = data.preview_url.replace('data:text/html;base64,', '');
        const code = decodeURIComponent(escape(atob(base64)));
        console.log("✅ Set currentCode from base64, length:", code.length);
        setCurrentCode(code);
        setStreamingText(code);
      } else if (data.is_multi_file) {
        console.log("📁 Multi-file project detected - leaving currentCode empty for now");
        // Don't set currentCode for multi-file projects - Builder will handle via project_files
        setCurrentCode('');
        setStreamingText('');
      } else {
        console.log("⚠️ Single-file project with no preview_url - extracting from content");
        // FALLBACK: Extract HTML from the content for preview
        const content = data.content || '';
        const htmlMatch = content.match(/```(?:html)?\n?([\s\S]*?)```/);
        if (htmlMatch && htmlMatch[1]) {
          const extractedCode = htmlMatch[1].trim();
          console.log("✅ Extracted HTML code for preview, length:", extractedCode.length);
          setCurrentCode(extractedCode);
          setStreamingText(extractedCode);
        } else {
          setCurrentCode('');
          setStreamingText('');
        }
      }

      // Restore chat history, try localStorage first (faster), fall back to DB
      let restored = false;
      try {
        const local = localStorage.getItem(`summon_chat_${data.id}`);
        if (local) {
          const parsed = JSON.parse(local);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setMessages(parsed);
            restored = true;
          }
        }
      } catch {}
      if (!restored && (data as any).chat_history && Array.isArray((data as any).chat_history) && (data as any).chat_history.length > 0) {
        setMessages((data as any).chat_history);
      }

      // Restore design config if saved
      if ((data as any).design_config) {
        setDesignConfig((data as any).design_config);
      }
      // Restore project brief
      if ((data as any).brief) {
        setProjectBrief((data as any).brief);
      }
    } catch (err) {
      console.error('Failed to load project:', err);
    }
  }, []);

  // Detect design choices from user messages and accumulate them
  const detectDesignChoice = useCallback((prompt: string) => {
    const styleOptions = ["Modern Minimal", "Bold & Playful", "Corporate Professional", "Editorial Magazine", "Dark & Moody", "Retro/Vintage"];
    const colorOptions = ["Ocean Breeze", "Sunset Glow", "Forest", "Royal Purple", "Rose Gold", "Monochrome"];
    const layoutOptions = ["Dashboard (sidebar)", "Landing Page (scroll)", "Marketplace (grid)", "Mobile App (tabs)"];

    const matchedStyle = styleOptions.find(s => prompt.includes(s));
    const matchedColor = colorOptions.find(c => prompt.includes(c));
    const matchedLayout = layoutOptions.find(l => prompt.includes(l));

    if (matchedStyle || matchedColor || matchedLayout) {
      setDesignConfig(prev => {
        const updated = {
          ...prev,
          ...(matchedStyle ? { style: matchedStyle } : {}),
          ...(matchedColor ? { colorPalette: matchedColor } : {}),
          ...(matchedLayout ? { layoutStyle: matchedLayout } : {}),
        };
        // Save to project if we have one
        const pid = projectIdRef.current;
        if (pid) {
          supabase.from('projects').update({ design_config: updated }).eq('id', pid).then(() => {});
        }
        return updated;
      });
    }

    // Detect URLs as inspiration
    const urlMatch = prompt.match(/https?:\/\/[^\s]+/);
    if (urlMatch && !urlMatch[0].includes('figma.com')) {
      setDesignConfig(prev => ({
        ...prev,
        inspirationUrls: [...(prev.inspirationUrls || []), urlMatch[0]],
      }));
    }
  }, []);

  // -----------------------------------------------------------------------
  // Auto-chain: run a subsequent phase against generate-code-chain
  // -----------------------------------------------------------------------
  const runChainPhase = useCallback(
    async (
      prompt: string,
      plan: string,
      phase: number,
      totalPhases: number,
      missing: string[],
      pid: string | null
    ) => {
      setChainPhase(phase);
      setChainTotalPhases(totalPhases);
      setChainMissingFiles(missing);

      const phaseId = crypto.randomUUID();
      const label = missing.length > 0
        ? `Building phase ${phase} of ${totalPhases}… generating ${missing.slice(0, 3).map(f => f.split("/").pop()).join(", ")}${missing.length > 3 ? ` + ${missing.length - 3} more` : ""}`
        : `Building phase ${phase} of ${totalPhases}…`;

      setMessages((prev) => [
        ...prev,
        { id: phaseId, role: "assistant" as const, content: `⚡ ${label}` },
      ]);

      try {
        // Gather current project files from the global store
        const existingFiles: Record<string, string> =
          (window as any).__summonMultiFiles || {};

        const sseAbort = new AbortController();
        abortRef.current = sseAbort;

        const { data: { session } } = await supabase.auth.getSession();
        const accessToken = session?.access_token || '';

        const response = await fetch(
          `/api/generate-code-chain`,
          {
            method: "POST",
            signal: sseAbort.signal,
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify({
              prompt,
              plan,
              phase,
              totalPhases,
              missingFiles: missing,
              existingFiles,
              history: messages
                .filter((m) => m.role !== "system")
                .slice(-6)
                .map((m) => ({
                  role: m.role,
                  content: m.content.substring(0, 600),
                })),
              user_id: user?.id,
              tier: modelTier,
            }),
          }
        );

        if (!response.ok) {
          const err = await response.json().catch(() => ({ error: `HTTP ${response.status}` }));
          throw new Error(err.error || `Chain phase failed (${response.status})`);
        }

        // Parse SSE exactly like the main generate flow
        const reader = response.body!.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let fullText = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const chunks = buffer.split("\n\n");
          buffer = chunks.pop() || "";

          for (const chunk of chunks) {
            if (!chunk.startsWith("data: ")) continue;
            try {
              const data = JSON.parse(chunk.slice(6));
              if (data.type === "delta") {
                fullText += data.text;
                setStreamingText((prev) => prev + data.text);
              } else if (data.type === "status") {
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === phaseId
                      ? { ...m, content: `⚡ ${data.text}` }
                      : m
                  )
                );
              } else if (data.type === "done") {
                const raw = data.fullText || fullText;
                if (raw.includes("```__summon_file:") || raw.includes("```__summon_edit:")) {
                  window.dispatchEvent(
                    new CustomEvent("summon:multifile-done", {
                      detail: { rawText: raw, buildSummary: null, isChainPhase: true },
                    })
                  );
                }
              }
            } catch {}
          }
        }

        // After this phase, check for remaining missing imports
        // (window.__summonMultiFiles is updated by the multifile-done listener in Builder)
        await new Promise((r) => setTimeout(r, 300)); // let Builder update files
        const updatedFiles: Record<string, string> =
          (window as any).__summonMultiFiles || {};
        const stillMissing = detectMissingImports(updatedFiles);

        // Remove progress message
        setMessages((prev) => prev.filter((m) => m.id !== phaseId));

        if (stillMissing.length > 0 && phase < MAX_CHAIN_PHASES) {
          // Trigger next phase
          console.log(
            `🔗 Phase ${phase} done, ${stillMissing.length} files still missing → phase ${phase + 1}`
          );
          await runChainPhase(
            prompt,
            plan,
            phase + 1,
            Math.min(totalPhases, MAX_CHAIN_PHASES),
            stillMissing,
            pid
          );
        } else {
          // Chaining complete
          setChainPhase(0);
          setChainTotalPhases(0);
          setChainMissingFiles([]);
          chainPromptRef.current = "";
          chainPlanRef.current = "";
          setIsGenerating(false);
          const doneMsg: Message = {
            id: crypto.randomUUID(),
            role: "assistant",
            timestamp: Date.now(),
            content:
              stillMissing.length > 0
                ? `Built across ${phase} phases! ${stillMissing.length} files couldn't be generated (hit max phases). You can ask me to create them individually.`
                : `🟧 All ${phase} phases complete, your app is fully built! Check the preview.`,
          };
          setMessages((prev) => [...prev, doneMsg]);
          playCompleteSound();
          trackEvent("chain_build_completed", {
            phases: phase,
            total_files: Object.keys(updatedFiles).length,
          });
        }
      } catch (err: any) {
        setChainPhase(0);
        setChainTotalPhases(0);
        setChainMissingFiles([]);
        chainPromptRef.current = "";
        chainPlanRef.current = "";
        setMessages((prev) => prev.filter((m) => m.id !== phaseId));
        const errMsg: Message = {
          id: crypto.randomUUID(),
          role: "system",
          content: `Chain phase ${phase} failed: ${err.message}`,
        };
        setMessages((prev) => [...prev, errMsg]);
        playErrorSound();
        setIsGenerating(false);
      }
    },
    [messages, user, modelTier]
  );

  const generate = useCallback(async (prompt: string) => {
    // Queue if already generating
    if (isGeneratingRef.current) {
      setQueuedPrompts(prev => [...prev, prompt]);
      const queuedMsg: Message = { id: crypto.randomUUID(), role: "system", timestamp: Date.now(), content: `Queued: "${prompt.slice(0, 60)}${prompt.length > 60 ? '...' : ''}"` };
      setMessages(prev => [...prev, queuedMsg]);
      return;
    }

    // ALWAYS use React/Vite multi-file mode
    if (!(window as any).__summonFramework) {
      (window as any).__summonFramework = 'react-vite';
      console.log('🟧 Framework set to react-vite (always multi-file)');
    }
    
    // (Single-file HTML mode removed, always multi-file)

    // Detect design choices before sending
    if (mode === 'architect') {
      detectDesignChoice(prompt);
    }

    // Capture code state before this generation for per-message undo
    const codeBeforeGen = currentCode;

    const userMsg: Message = { id: crypto.randomUUID(), role: "user", timestamp: Date.now(), content: prompt };
    setMessages(prev => [...prev, userMsg]);
    setIsGenerating(true);
    const buildStartTime = Date.now();
    trackEvent('build_started', { mode, framework: (window as any).__summonFramework || 'html' });

    // Show progress messages while generating
    const progressMessages = [
      "Understanding your request...",
      "Designing the layout...",
      "Writing HTML & CSS...",
      "Adding interactivity...",
      "Polishing the details...",
      "Almost there...",
    ];
    let progressIdx = 0;
    const progressId = crypto.randomUUID();
    setMessages(prev => [...prev, { id: progressId, role: "assistant", content: progressMessages[0]! }]);
    const progressInterval = setInterval(() => {
      progressIdx = Math.min(progressIdx + 1, progressMessages.length - 1);
      setMessages(prev => prev.map(m => m.id === progressId ? { ...m, content: progressMessages[progressIdx]! } : m));
    }, 3000);

    // Auto-create project on first message
    const pid = await ensureProject(prompt);

    playSubmitSound();
    // Clear attached image after it's included in this request
    const hadImage = !!(window as any).__summonImage;
    setTimeout(() => { delete (window as any).__summonImage; }, 100);

    try {
      // Use direct fetch for SSE streaming through the configured builder engine.
      const { data: { session } } = await supabase.auth.getSession();
      const accessToken = session?.access_token || '';

      // SSE resilience: 90s overall timeout + 30s inactivity timeout
      const sseAbort = new AbortController();
      abortRef.current = sseAbort;
      const SSE_TIMEOUT_MS = 180_000; // 3 minutes for large multi-file apps
      const SSE_INACTIVITY_MS = 30_000;
      let lastEventTime = Date.now();
      const overallTimer = setTimeout(() => sseAbort.abort(), SSE_TIMEOUT_MS);
      const inactivityCheck = setInterval(() => {
        if (Date.now() - lastEventTime > SSE_INACTIVITY_MS) {
          sseAbort.abort();
        }
      }, 5000);

      const multiFiles = (window as any).__summonMultiFiles;
      if (multiFiles && Object.keys(multiFiles).length > 0) {
        console.log(`📁 Including ${Object.keys(multiFiles).length} files in context for follow-up prompt:`, Object.keys(multiFiles));
      }

      const response = await callBuilderEngine({
        mode,
        prompt: projectBrief ? `[PROJECT CONTEXT: ${projectBrief}]\n\n${prompt}` : prompt,
        currentCode: currentCode || undefined,
        history: messages
          .filter(m => m.role !== 'system')
          .slice(-20)
          .map(m => ({ role: m.role, content: m.content.substring(0, 2000) })),
        designConfig: mode === 'architect' ? designConfig : undefined,
        userId: user?.id,
        files: multiFiles && Object.keys(multiFiles).length > 0 ? multiFiles : undefined,
        framework: (window as any).__summonFramework,
        image: (window as any).__summonImage,
        database: (window as any).__summonDatabase,
        tier: modelTier,
        accessToken,
        architect: mode === 'architect'
          ? {
              phase: isAwaitingPlanApproval ? 'build' : 'plan',
              approvedPlan: isAwaitingPlanApproval ? currentPlan : undefined,
            }
          : undefined,
        signal: sseAbort.signal,
      });

      if (!response.ok) {
        let errorData: any;
        try { errorData = await response.json(); } catch { errorData = { error: `HTTP ${response.status}` }; }
        if (errorData?.rateLimited) {
          throw Object.assign(new Error(errorData.error), { rateLimited: true });
        }
        throw new Error(errorData?.error || `Generation failed (${response.status})`);
      }

      const contentType = response.headers.get('content-type') || '';

      if (contentType.includes('text/event-stream')) {
        // Streaming response, show live text
        clearInterval(progressInterval);
        // Reset inactivity tracker now that stream started
        lastEventTime = Date.now();
        setMessages(prev => prev.map(m => m.id === progressId ? { ...m, content: "Generating..." } : m));
        setStreamingText("");

        const reader = response.body!.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let gotDone = false;
        let completionMessageAdded = false;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const chunks = buffer.split('\n\n');
          buffer = chunks.pop() || '';

          for (const chunk of chunks) {
            if (chunk.startsWith('data: ')) {
              lastEventTime = Date.now(); // track SSE activity
              try {
                const data = JSON.parse(chunk.slice(6));
                if (data.type === 'plan') {
                  // In architect mode, this is the complete plan ready for approval
                  if (mode === 'architect' && !isAwaitingPlanApproval) {
                    playPlanSound();
                    clearInterval(progressInterval);
                    setCurrentPlan(data.text);
                    setMessages(prev => prev.filter(m => m.id !== progressId));
                    setIsGenerating(false);
                    setStreamingText("");
                  } else {
                    // Legacy plan handling for other modes
                    playPlanSound();
                    clearInterval(progressInterval);
                    setMessages(prev => {
                      const planMsg: Message = { id: crypto.randomUUID(), role: "assistant", timestamp: Date.now(), content: `🟧 ${data.text}` };
                      const idx = prev.findIndex(m => m.id === progressId);
                      if (idx >= 0) {
                        const updated = [...prev];
                        updated.splice(idx, 0, planMsg);
                        return updated.map(m => m.id === progressId ? { ...m, content: "Building your app..." } : m);
                      }
                      return [...prev, planMsg];
                    });
                  }
                } else if (data.type === 'status') {
                  // Live status update, update the progress message
                  setMessages(prev => prev.map(m => m.id === progressId ? { ...m, content: `⚡ ${data.text}` } : m));
                } else if (data.type === 'delta') {
                  // During architect plan phase, don't accumulate into streamingText
                  // (it would show in the code/preview panel as raw text)
                  if (!(mode === 'architect' && !isAwaitingPlanApproval)) {
                    setStreamingText(prev => prev + data.text);
                  }
                } else if (data.type === 'done') {
                  gotDone = true;
                  
                  // Resolve the raw text from multiple sources:
                  // 1. data.rawText (legacy multi-file format)
                  // 2. data.fullText (what aiRouter actually sends)
                  // 3. accumulated streamingText (fallback)
                  const rawText = data.rawText || data.fullText || await new Promise<string>(resolve => {
                    setStreamingText(prev => { resolve(prev); return prev; });
                  });
                  
                  // Extract BUILD_SUMMARY from rawText if not provided
                  const buildSummary = data.buildSummary || (() => {
                    const m = rawText.match(/<!--\s*BUILD_SUMMARY:\s*([\s\S]*?)-->/);
                    return m ? m[1].trim() : null;
                  })();
                  
                  // Check if this contains multi-file blocks
                  const hasFileBlocks = rawText.includes('```__summon_file:') || rawText.includes('```__summon_edit:');
                  const isMultiFile = data.multiFile || hasFileBlocks;
                  
                  console.log('[SUMMON] done event received, isMultiFile:', isMultiFile, 'rawText length:', rawText?.length || 0, 'hasFileBlocks:', hasFileBlocks, 'summary:', !!buildSummary);
                  
                  if (isMultiFile && rawText) {
                    // Always treat __summon_file blocks as multi-file
                    window.dispatchEvent(new CustomEvent('summon:multifile-done', { 
                      detail: { rawText, buildSummary } 
                    }));
                    
                    setMessages(prev => prev.filter(m => m.id !== progressId));
                    const aiMsg: Message = {
                      id: crypto.randomUUID(),
                      role: "assistant",
                      timestamp: Date.now(),
                      content: buildSummary ? formatBuildSummary(buildSummary) : "Built your files! Check the file tree and preview, this is looking clean 🟧",
                      choices: buildSummary ? extractNextSuggestions(buildSummary) : undefined,
                      codeSnapshot: codeBeforeGen || undefined,
                    };
                    setMessages(prev => [...prev, aiMsg]);
                    // Extract and save project brief
                    const brief = extractProjectBrief(
                      messages.filter(m => m.role !== 'system').concat([userMsg]),
                      projectBrief
                    );
                    if (brief && brief !== projectBrief) {
                      setProjectBrief(brief);
                      const bPid = pid || projectIdRef.current;
                      if (bPid) {
                        supabase.from('projects').update({ brief } as any).eq('id', bPid).then(() => {});
                      }
                    }
                    playCompleteSound();
                    trackEvent('build_completed', { duration_ms: Date.now() - buildStartTime, has_code: true, framework: 'react-vite' });
                    
                    // Reset plan approval state after successful build
                    if (mode === 'architect' && isAwaitingPlanApproval) {
                      setCurrentPlan(null);
                      setIsAwaitingPlanApproval(false);
                    }

                    // --- CRITICAL FIX 7: Import validation + Auto-chaining ---
                    // Wait briefly for Builder to process the multifile-done event and update __summonMultiFiles
                    setTimeout(async () => {
                      try {
                        const currentFiles: Record<string, string> = (window as any).__summonMultiFiles || {};
                        
                        // CRITICAL FIX: Import validation as promised by the edge function
                        const missingImports = detectMissingImports(currentFiles);
                        if (missingImports.length > 0) {
                          console.warn(`⚠️ Import validation failed: ${missingImports.length} missing imports`, missingImports);
                          // Log warning but don't block (graceful degradation as suggested)
                          const warningMsg: Message = {
                            id: crypto.randomUUID(),
                            role: "system",
                            timestamp: Date.now(),
                            content: `⚠️ Import validation: ${missingImports.length} imports reference missing files. Auto-generating missing files...`,
                          };
                          setMessages(prev => [...prev, warningMsg]);
                        }
                        
                        const planText = rawText.match(/<!--\s*PLAN:\s*([\s\S]*?)-->/)?.[1] || '';
                        const shouldChain = missingImports.length > 0 || planLooksLarge(planText);

                        if (shouldChain && missingImports.length > 0) {
                          console.log(`🔗 Auto-chain triggered: ${missingImports.length} missing imports detected`, missingImports);
                          const estimatedPhases = Math.min(Math.ceil(missingImports.length / 6) + 1, MAX_CHAIN_PHASES);
                          chainPromptRef.current = prompt;
                          chainPlanRef.current = planText || prompt;
                          
                          await runChainPhase(
                            prompt,
                            planText || prompt,
                            2, // phase 2 (phase 1 just completed)
                            estimatedPhases,
                            missingImports,
                            pid || projectIdRef.current
                          );
                        } else {
                          setIsGenerating(false);
                          
                          // If no major issues, just log any remaining import issues
                          if (missingImports.length > 0 && missingImports.length <= 3) {
                            console.log(`ℹ️ ${missingImports.length} minor import mismatches (not auto-fixing):`, missingImports);
                          }
                        }
                      } catch (chainErr) {
                        console.error('Import validation/auto-chain check failed:', chainErr);
                        setIsGenerating(false);
                      }
                    }, 500);
                    // Don't set isGenerating=false here if chaining might start
                    // (the chain or the setTimeout above will handle it)
                    
                  } else if (data.code || rawText) {
                    const code = data.code || rawText;
                    // Conversational reply (e.g. clarifying questions), no markup at all.
                    // Show it in the chat, never in the preview/code panel.
                    const looksLikeCode = /<!DOCTYPE|<html|<body|<div|```|import\s|export\s|function\s|const\s+\w+\s*=/i.test(code);
                    if (!looksLikeCode) {
                      setStreamingText("");
                      setMessages(prev => prev.filter(m => m.id !== progressId));
                      let convoText = code.trim();
                      let convoChoices = extractNextSuggestions(convoText);
                      const sugIdx = convoText.search(/SUGGESTIONS:/i);
                      if (sugIdx >= 0) convoText = convoText.slice(0, sugIdx).trim();
                      completionMessageAdded = true;
                      setMessages(prev => [...prev, {
                        id: crypto.randomUUID(),
                        role: "assistant",
                        timestamp: Date.now(),
                        content: convoText,
                        choices: convoChoices,
                      }]);
                      setIsGenerating(false);
                      continue;
                    }
                    setCurrentCode(code);
                    setStreamingText(code);


                    const activePid = pid || projectIdRef.current;
                    if (data.projectName && activePid) {
                      setProjectName(data.projectName);
                      await supabase.from('projects').update({ name: data.projectName }).eq('id', activePid);
                      queryClient.invalidateQueries({ queryKey: ['projects'] });
                    }

                    if (activePid) {
                      await saveCodeToProject(code, activePid);
                    } else {
                      toast.warning("Code generated but not saved, sign in to save projects.");
                    }

                    if (!completionMessageAdded) {
                      completionMessageAdded = true;
                      setMessages(prev => prev.filter(m => m.id !== progressId));
                      const aiMsg: Message = {
                        id: crypto.randomUUID(),
                        role: "assistant",
                        timestamp: Date.now(),
                        content: buildSummary ? formatBuildSummary(buildSummary) : (mode === 'architect' ? "Phase built! Check the preview →" : "Done! Your app is ready, check the preview and let me know what you think 🟧"),
                        choices: buildSummary ? extractNextSuggestions(buildSummary) : undefined,
                        codeSnapshot: codeBeforeGen || undefined,
                      };
                      setMessages(prev => [...prev, aiMsg]);
                    }
                    // Extract and save project brief
                    const brief2 = extractProjectBrief(
                      messages.filter(m => m.role !== 'system').concat([userMsg]),
                      projectBrief
                    );
                    if (brief2 && brief2 !== projectBrief) {
                      setProjectBrief(brief2);
                      const bPid2 = pid || projectIdRef.current;
                      if (bPid2) {
                        supabase.from('projects').update({ brief: brief2 } as any).eq('id', bPid2).then(() => {});
                      }
                    }
                    playCompleteSound();
                    trackEvent('build_completed', { duration_ms: Date.now() - buildStartTime, has_code: true, framework: (window as any).__summonFramework || 'react-vite' });
                  } else if (data.message && !data.message.includes('__summon_file:') && !data.message.includes('```tsx') && !data.message.includes('```jsx')) {
                    // Planning response (only if it's NOT code), check for BUILD_READY signal
                    if (data.buildReady && data.buildSummary) {
                      setIsReadyToBuild(true);
                      setBuildSummary(data.buildSummary);
                    }
                    // Also detect BUILD_READY inline in message text (fallback)
                    let displayMessage = data.message;
                    const inlineBuildReady = displayMessage.match(/BUILD_READY:\s*(.+)/);
                    if (inlineBuildReady) {
                      setIsReadyToBuild(true);
                      setBuildSummary(inlineBuildReady[1].trim());
                      displayMessage = displayMessage.replace(/BUILD_READY:\s*.+/, '').trim();
                    }
                    let choices = data.choices as string[] | undefined;
                    if (!choices) {
                      const fenced = /```choices\s*\n?(\[[\s\S]*?\])\s*\n?```/;
                      const unfenced = /\n?choices\s*(\[[\s\S]*?\])\s*$/i;
                      for (const regex of [fenced, unfenced]) {
                        const match = displayMessage.match(regex);
                        if (match) {
                          try {
                            const parsed = JSON.parse(match[1]);
                            if (Array.isArray(parsed) && parsed.length > 0) {
                              choices = parsed;
                              displayMessage = displayMessage.replace(regex, '').trim();
                              break;
                            }
                          } catch {}
                        }
                      }
                    }
                    if (!choices && mode === 'architect') {
                      const lines = displayMessage.split('\n').map((l: string) => l.trim()).filter(Boolean);
                      const optionLines: string[] = [];
                      for (const line of lines) {
                        const m = line.match(/^[-•]\s+(.+)$/) || line.match(/^\d[.)]\s+(.+)$/);
                        if (m && m[1].length > 3 && m[1].length < 80) {
                          optionLines.push(m[1].replace(/\*\*/g, ''));
                        }
                      }
                      if (optionLines.length === 0) {
                        const shortLines = lines.filter((l: string) => l.length > 5 && l.length < 80 && !l.endsWith('?') && !l.endsWith('.') && (l.endsWith(')') || l.startsWith('**')));
                        if (shortLines.length >= 2 && shortLines.length <= 5) {
                          for (const l of shortLines) {
                            optionLines.push(l.replace(/\*\*/g, '').replace(/\(.*\)$/, '').trim());
                          }
                        }
                      }
                      if (optionLines.length >= 2 && optionLines.length <= 6) choices = optionLines;
                    }

                    setMessages(prev => prev.filter(m => m.id !== progressId));
                    const aiMsg: Message = {
                      id: crypto.randomUUID(),
                      role: "assistant",
                      timestamp: Date.now(),
                      content: displayMessage,
                      ...(choices ? { choices } : {}),
                    };
                    setMessages(prev => [...prev, aiMsg]);
                  }
                } else if (data.type === 'error') {
                  throw new Error(data.error);
                }
              } catch (parseErr: any) {
                if (parseErr.message && !parseErr.message.includes('JSON')) throw parseErr;
              }
            }
          }
        }
        
        // Clean up SSE timers
        clearTimeout(overallTimer);
        clearInterval(inactivityCheck);
        
        // Fallback: if stream ended without a 'done' event (edge function killed by wall clock),
        // extract code from whatever we streamed
        if (!gotDone && !completionMessageAdded) {
          const streamed = await new Promise<string>(resolve => {
            setStreamingText(prev => { resolve(prev); return prev; });
          });
          if (streamed && streamed.length > 100) {
            const hasFileBlocks = streamed.includes('```__summon_file:') || streamed.includes('```__summon_edit:');
            
            if (hasFileBlocks) {
              // Multi-file recovery
              const recoverySummaryMatch = streamed.match(/<!--\s*BUILD_SUMMARY:\s*([\s\S]+?)\s*-->/);
              const recoverySummary = recoverySummaryMatch ? recoverySummaryMatch[1]!.trim() : null;
              window.dispatchEvent(new CustomEvent('summon:multifile-done', { 
                detail: { rawText: streamed, buildSummary: recoverySummary } 
              }));
              setMessages(prev => prev.filter(m => m.id !== progressId));
              setMessages(prev => [...prev, {
                id: crypto.randomUUID(),
                role: "assistant" as const,
                timestamp: Date.now(),
                content: recoverySummary ? formatBuildSummary(recoverySummary) : "✅ Built! Check the preview, should be looking pretty good 👀",
                choices: recoverySummary ? extractNextSuggestions(recoverySummary) : undefined,
                codeSnapshot: codeBeforeGen || undefined,
              }]);
            } else {
              // Single code fallback
              let code = streamed;
              const doctypeIdx = code.indexOf('<!DOCTYPE');
              const htmlIdx = code.indexOf('<html');
              const startIdx = doctypeIdx >= 0 ? doctypeIdx : htmlIdx;
              if (startIdx > 0) code = code.substring(startIdx);
              const endIdx = code.lastIndexOf('</html>');
              if (endIdx >= 0) code = code.substring(0, endIdx + 7);
              
              if (code.length > 100) {
                setCurrentCode(code);
                setStreamingText(code);
                const activePid = pid || projectIdRef.current;
                if (activePid) await saveCodeToProject(code, activePid);
                setMessages(prev => prev.filter(m => m.id !== progressId));
                const recoverySummaryMatch = code.match(/<!--\s*BUILD_SUMMARY:\s*([\s\S]+?)\s*-->/);
                const recoverySummary = recoverySummaryMatch ? recoverySummaryMatch[1]!.trim() : null;
                setMessages(prev => [...prev, {
                  id: crypto.randomUUID(),
                  role: "assistant" as const,
                  timestamp: Date.now(),
                  content: recoverySummary ? formatBuildSummary(recoverySummary) : "✅ Built! Check the preview, should be looking pretty good 👀",
                  choices: recoverySummary ? extractNextSuggestions(recoverySummary) : undefined,
                  codeSnapshot: codeBeforeGen || undefined,
                }]);
              }
            }
          }
        }
      } else {
        // Non-streaming, clean up SSE timers
        clearTimeout(overallTimer);
        clearInterval(inactivityCheck);
        // Non-streaming fallback
        const data = await response.json();
        if (data?.error) throw new Error(data.error);
        clearInterval(progressInterval);
        if (data?.code) {
          setCurrentCode(data.code);
          setStreamingText(data.code);
          const activePid = pid || projectIdRef.current;
          if (activePid) await saveCodeToProject(data.code, activePid);
          setMessages(prev => prev.filter(m => m.id !== progressId));
          const fallbackSummaryMatch = data.code.match(/<!--\s*BUILD_SUMMARY:\s*([\s\S]+?)\s*-->/);
          const fallbackSummary = fallbackSummaryMatch ? fallbackSummaryMatch[1].trim() : null;
          setMessages(prev => [...prev, { id: crypto.randomUUID(), role: "assistant" as const, timestamp: Date.now(), content: fallbackSummary ? formatBuildSummary(fallbackSummary) : "Done! Check the preview, let me know what you think 🟧", choices: fallbackSummary ? extractNextSuggestions(fallbackSummary) : undefined, codeSnapshot: codeBeforeGen || undefined }]);
        } else if (data?.message) {
          setMessages(prev => prev.filter(m => m.id !== progressId));
          setMessages(prev => [...prev, { id: crypto.randomUUID(), role: "assistant" as const, timestamp: Date.now(), content: data.message, ...(data.choices ? { choices: data.choices } : {}) }]);
        } else {
          throw new Error("Unexpected response from AI");
        }
      }
    } catch (err: any) {
      clearInterval(progressInterval);
      // Clean up SSE timers on error
      // SSE timer cleanup handled inside stream block
      
      // Try to recover streamed code before showing error
      const recoveredCode = await new Promise<string>(resolve => {
        setStreamingText(prev => { resolve(prev); return prev; });
      });
      if (recoveredCode && (recoveredCode.includes('<!DOCTYPE') || recoveredCode.includes('<html'))) {
        let code = recoveredCode;
        const si = code.indexOf('<!DOCTYPE') >= 0 ? code.indexOf('<!DOCTYPE') : code.indexOf('<html');
        if (si > 0) code = code.substring(si);
        const ei = code.lastIndexOf('</html>');
        if (ei >= 0) code = code.substring(0, ei + 7);
        if (code.length > 200) {
          setCurrentCode(code);
          setStreamingText(code);
          const activePid = pid || projectIdRef.current;
          if (activePid) await saveCodeToProject(code, activePid);
          setMessages(prev => prev.filter(m => m.id !== progressId));
          setMessages(prev => [...prev, {
            id: crypto.randomUUID(), role: "assistant" as const, timestamp: Date.now(),
            content: "✅ Built! Check the preview.",
            codeSnapshot: codeBeforeGen || undefined,
          }]);
          playCompleteSound();
          return; // Don't show error, we recovered!
        }
      }
      
      trackEvent('build_error', { error_type: err.rateLimited ? 'rate_limited' : (err.message || 'unknown') });
      Sentry.captureException(err);
      
      setMessages(prev => prev.filter(m => m.id !== progressId));
      if (err.rateLimited) {
        const errMsg: Message = {
          id: crypto.randomUUID(),
          role: "system",
          content: "🚫 You've hit your build limit. Upgrade to Pro for 50 builds/hour, or add your own API key for unlimited builds.",
        };
        setMessages(prev => [...prev, errMsg]);
        toast.error("Build limit reached", {
          description: "Upgrade to Pro or add your own API key.",
          action: { label: "Upgrade", onClick: () => window.open("/settings?tab=billing", "_self") },
        });
      } else {
        const isConnectionError = err.message === 'Load failed' || err.message === 'Failed to fetch' || err.name === 'AbortError';
        const errMsg: Message = {
          id: crypto.randomUUID(),
          role: "system",
          content: isConnectionError
            ? "Connection interrupted, your progress was saved. Tap send to continue."
            : `Error: ${err.message || "Failed to generate code"}`,
        };
        setMessages(prev => [...prev, errMsg]);
        playErrorSound();
      }
    } finally {
      // Don't clear isGenerating if auto-chaining is about to start
      // (the chain handler or the setTimeout in the done handler will clear it)
      if (chainPhase === 0 && !chainPromptRef.current) {
        setIsGenerating(false);
      }
      // Process queue
      setQueuedPrompts(prev => {
        if (prev.length > 0) {
          const next = prev[0]!;
          const rest = prev.slice(1);
          // Remove the "Queued:" system message for this prompt
          setMessages(msgs => msgs.filter(m => !(m.role === 'system' && m.content.startsWith('Queued:') && m.content.includes(next.slice(0, 30)))));
          setTimeout(() => generate(next), 100);
          return rest;
        }
        return prev;
      });
    }
  }, [mode, currentCode, messages, ensureProject, saveCodeToProject, detectDesignChoice, designConfig, user, runChainPhase, chainPhase]);

  const stopGenerating = useCallback(() => {
    abortRef.current?.abort();
    setIsGenerating(false);
  }, []);

  const resetChat = useCallback(() => {
    // Clear localStorage for current project
    const pid = projectIdRef.current;
    if (pid) {
      try { localStorage.removeItem(`summon_chat_${pid}`); } catch {}
    }
    setMessages([]);
    setCurrentCodeRaw("");
    setCodeHistory([]);
    setRedoStack([]);
    setStreamingText("");
    setIsGenerating(false);
    projectIdRef.current = null;
    setProjectId(null);
    setIsMultiFileProject(false);
    setProjectName("");
    setDesignConfig({});
    setProjectBrief(undefined);
    
    // Reset plan approval state
    setCurrentPlan(null);
    setIsAwaitingPlanApproval(false);
    setIsReadyToBuild(false);
    setBuildSummary('');
    
    // Clear global state variables that might cause caching issues
    try {
      const oldFileCount = Object.keys((window as any).__summonMultiFiles || {}).length;
      delete (window as any).__summonMultiFiles;
      delete (window as any).__summonFramework;
      delete (window as any).__summonImage;
      delete (window as any).__summonDatabase;
      console.log(`🧹 Cleared global SUMMON state variables (was tracking ${oldFileCount} files)`);
    } catch (error) {
      console.warn('Failed to clear some global variables:', error);
    }
  }, []);

  const renameProject = useCallback(async (newName: string) => {
    setProjectName(newName);
    const pid = projectIdRef.current;
    if (pid) {
      await supabase.from('projects').update({ name: newName }).eq('id', pid);
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    }
  }, [queryClient]);

  // Undo to a specific message's code snapshot
  const undoToMessage = useCallback((msgId: string) => {
    const msg = messages.find(m => m.id === msgId);
    if (msg?.codeSnapshot !== undefined) {
      setCurrentCode(msg.codeSnapshot);
      setStreamingText(msg.codeSnapshot);
      toast.success("Reverted to before this change");
    }
  }, [messages]);

  return { 
    messages, currentCode, isGenerating, streamingText, mode, 
    projectId, projectName, designConfig, opusMode, modelTier,
    undoCount, redoCount, undo, redo, isMultiFileProject,
    setMode, setOpusMode, setModelTier, generate, stopGenerating, resetChat, setCurrentCode, loadProject, setDesignConfig, renameProject,
    undoToMessage,
    // New architect phase management
    architectPhase, setArchitectPhase, requirements, setRequirements, projectPlan, setProjectPlan,
    // Plan approval workflow
    currentPlan, isAwaitingPlanApproval, approvePlan, revisePlan,
    // Conversational architect, "Build It" button
    isReadyToBuild, buildSummary,
    // Auto-chaining state
    isChaining, chainPhase, chainTotalPhases, chainMissingFiles,
  };
}
