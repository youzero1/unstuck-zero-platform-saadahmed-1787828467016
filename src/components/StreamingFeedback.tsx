import { useMemo, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PixelNote, PixelLightning, PixelCheck } from "./PixelIcons";
import { FileCode, Clock, Loader2, Sparkles, ShieldCheck, Brain, Wrench } from "lucide-react";

interface StreamingFeedbackProps {
  streamingText: string;
  isGenerating: boolean;
  mode?: string;
  isAwaitingPlanApproval?: boolean;
  isFirstBuild?: boolean;
}

interface DetectedFile {
  path: string;
  startIndex: number;
}

function parseFiles(text: string): DetectedFile[] {
  const files: DetectedFile[] = [];
  const regex = /```__summon_file:([^\n`]+)/g;
  let match;
  while ((match = regex.exec(text)) !== null) {
    files.push({ path: match[1]!.trim(), startIndex: match.index });
  }
  return files;
}

// Parse <!-- STATUS: ... --> narrations that Summon emits while building
function parseStatuses(text: string): string[] {
  const out: string[] = [];
  const regex = /<!--\s*STATUS:\s*([^>]+?)\s*-->/g;
  let match;
  while ((match = regex.exec(text)) !== null) {
    const msg = match[1]!.replace(/-->$/, '').trim();
    if (msg) out.push(msg);
  }
  return out;
}

// Detect the current high-level phase based on stream content
type Phase = 'connecting' | 'thinking' | 'planning' | 'scaffolding' | 'building' | 'polishing';

function detectPhase(text: string, fileCount: number, hasBytes: boolean): Phase {
  if (!hasBytes) return 'connecting';
  if (/polish|fix|validat|double[- ]check|caught|self[- ]review/i.test(text.slice(-400))) return 'polishing';
  if (fileCount >= 3) return 'building';
  if (fileCount >= 1) return 'scaffolding';
  if (/<!--\s*PLAN:/i.test(text)) return 'planning';
  return 'thinking';
}

const PHASE_COPY: Record<Phase, { label: string; icon: React.ReactNode; hint: string }> = {
  connecting:  { label: 'Connecting to Summon',     icon: <Loader2 className="w-3.5 h-3.5 animate-spin text-accent" />, hint: 'Waking up the engine...' },
  thinking:    { label: 'Thinking it through',     icon: <Brain className="w-3.5 h-3.5 text-accent" />,               hint: 'Reading your request and sketching the approach.' },
  planning:    { label: 'Planning the architecture', icon: <PixelLightning size={14} />,                              hint: 'Deciding components, state, and data flow.' },
  scaffolding: { label: 'Scaffolding the project', icon: <FileCode className="w-3.5 h-3.5 text-accent" />,            hint: 'Setting up package.json, entry files, and styles.' },
  building:    { label: 'Writing your app',        icon: <Sparkles className="w-3.5 h-3.5 text-accent" />,            hint: 'Generating each component with real functionality.' },
  polishing:   { label: 'Polishing & self-checking', icon: <ShieldCheck className="w-3.5 h-3.5 text-accent" />,       hint: 'Validating imports and fixing any slips before you see it.' },
};

// Rotating "labor illusion" facts, shows users what's happening under the hood
const TRANSPARENCY_FACTS = [
  'Most builders ship 1 file. Summon writes the whole project.',
  'Every import path is checked before you see the preview.',
  'Components get real state, not placeholder buttons.',
  'Mobile breakpoints are wired from 375px upward.',
  'Sample data is generated so your app looks alive on load.',
  'TypeScript types are inferred for every prop.',
  'If Summon catches its own mistake, it fixes it before delivery.',
  'Tailwind classes are tuned for the design system, not generic defaults.',
];

function formatElapsed(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
}

export default function StreamingFeedback({ streamingText, isGenerating, mode, isAwaitingPlanApproval, isFirstBuild }: StreamingFeedbackProps) {
  const [elapsed, setElapsed] = useState(0);
  const [factIndex, setFactIndex] = useState(0);
  const startTimeRef = useRef(Date.now());
  const feedEndRef = useRef<HTMLDivElement>(null);

  // Reset timer when generation starts
  useEffect(() => {
    if (isGenerating) {
      startTimeRef.current = Date.now();
      setElapsed(0);
      const interval = setInterval(() => {
        setElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }, 1000);
      return () => clearInterval(interval);
    }
    return undefined;
  }, [isGenerating]);

  // Rotate the transparency fact every ~7s
  useEffect(() => {
    if (!isGenerating) return;
    const t = setInterval(() => setFactIndex((i) => (i + 1) % TRANSPARENCY_FACTS.length), 7000);
    return () => clearInterval(t);
  }, [isGenerating]);

  const files = useMemo(() => parseFiles(streamingText), [streamingText]);
  const statuses = useMemo(() => parseStatuses(streamingText), [streamingText]);
  const hasBytes = streamingText.length > 0;
  const phase = useMemo(() => detectPhase(streamingText, files.length, hasBytes), [streamingText, files.length, hasBytes]);
  const phaseCopy = PHASE_COPY[phase];

  // Auto-scroll feed
  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [files.length, statuses.length]);

  // First-build expectation primer, shown only when this is the first build AND we're still early
  const showPrimer = isFirstBuild && elapsed < 25 && files.length < 2;
  const isArchitect = mode === 'architect';
  const headerLabel = isArchitect ? (isAwaitingPlanApproval ? 'Building from your plan' : 'Architecting') : phaseCopy.label;
  const latestStatus = statuses[statuses.length - 1];

  return (
    <div className="flex justify-start">
      <div className="bg-card border border-border rounded-2xl px-4 py-3 text-sm w-full max-w-sm">
        {/* First-build expectation primer */}
        <AnimatePresence>
          {showPrimer && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, height: 'auto', marginBottom: 12 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              className="overflow-hidden"
            >
              <div className="rounded-xl border border-accent/30 bg-accent/5 px-3 py-2.5 text-[11px] leading-relaxed">
                <div className="flex items-center gap-1.5 mb-1 text-accent font-semibold uppercase tracking-wider text-[10px]">
                  <Sparkles className="w-3 h-3" /> Heads up, first builds go deep
                </div>
                <p className="text-muted-foreground">
                  Summon plans the architecture, writes every file, then self-validates. Expect <span className="text-foreground font-medium">30-90 seconds</span>, you'll see each step live.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Header, phase + elapsed */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2 text-foreground font-medium">
            {phaseCopy.icon}
            <span>{headerLabel}</span>
            <span className="inline-flex gap-0.5">
              <span className="w-1.5 h-1.5 bg-accent rounded-xs animate-bounce" style={{ animationDelay: "0ms" }} />
              <span className="w-1.5 h-1.5 bg-accent rounded-xs animate-bounce" style={{ animationDelay: "150ms" }} />
              <span className="w-1.5 h-1.5 bg-accent rounded-xs animate-bounce" style={{ animationDelay: "300ms" }} />
            </span>
          </div>
          <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
            <Clock className="w-3 h-3" />
            {formatElapsed(elapsed)}
          </div>
        </div>

        {/* Phase hint OR latest STATUS narration from Summon */}
        <AnimatePresence mode="wait">
          <motion.div
            key={latestStatus || phase}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.25 }}
            className="text-[11px] text-muted-foreground mb-2 italic"
          >
            {latestStatus ? (
              <span className="not-italic"><span className="text-accent font-medium">Summon:</span> {latestStatus}</span>
            ) : (
              phaseCopy.hint
            )}
          </motion.div>
        </AnimatePresence>

        {/* File counter */}
        {files.length > 0 && (
          <div className="text-[11px] text-muted-foreground mb-2 flex items-center gap-1.5">
            <Wrench className="w-3 h-3" />
            File {files.length}{files.length > 1 ? ` of ~${Math.max(files.length, Math.ceil(files.length * 1.3))}` : ''}
          </div>
        )}

        {/* File feed */}
        <div className="max-h-32 overflow-y-auto space-y-1 scrollbar-thin">
          <AnimatePresence mode="popLayout">
            {files.map((file, i) => {
              const isLast = i === files.length - 1;
              return (
                <motion.div
                  key={file.path}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`flex items-center gap-2 text-xs py-0.5 ${isLast ? 'text-foreground' : 'text-muted-foreground'}`}
                >
                  {isLast ? (
                    <Loader2 className="w-3 h-3 text-accent animate-spin flex-shrink-0" />
                  ) : (
                    <PixelCheck size={12} className="flex-shrink-0" />
                  )}
                  <span className="truncate font-mono">{file.path}</span>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {files.length === 0 && hasBytes && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="w-3 h-3 text-accent animate-spin" />
              <span>Analyzing and planning…</span>
            </div>
          )}
          {files.length === 0 && !hasBytes && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="w-3 h-3 text-accent animate-spin" />
              <span>Connecting to Summon...</span>
            </div>
          )}
          <div ref={feedEndRef} />
        </div>

        {/* Rotating transparency fact + byte counter */}
        <div className="mt-3 pt-2 border-t border-border/50 flex items-center justify-between gap-2">
          <AnimatePresence mode="wait">
            <motion.span
              key={factIndex}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="text-[10px] text-muted-foreground/70 leading-snug flex-1"
            >
              {TRANSPARENCY_FACTS[factIndex]}
            </motion.span>
          </AnimatePresence>
          {hasBytes && (
            <span className="text-[10px] text-muted-foreground/40 font-mono shrink-0">
              {(streamingText.length / 1024).toFixed(1)}KB
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// Streaming code viewer for the Code tab
export function StreamingCodeView({ streamingText }: { streamingText: string }) {
  const containerRef = useRef<HTMLPreElement>(null);
  const files = useMemo(() => parseFiles(streamingText), [streamingText]);

  // Get current file content being streamed
  const currentContent = useMemo(() => {
    if (files.length === 0) return streamingText;
    const lastFile = files[files.length - 1]!;
    const afterMarker = streamingText.indexOf('\n', lastFile.startIndex);
    if (afterMarker === -1) return '';
    return streamingText.slice(afterMarker + 1);
  }, [streamingText, files]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [currentContent]);

  return (
    <div className="h-full flex flex-col bg-[#282c34] text-[#abb2bf]">
      {files.length > 0 && (
        <div className="flex gap-0 border-b border-[#3e4451] overflow-x-auto scrollbar-thin bg-[#21252b]">
          {files.map((f, i) => {
            const isActive = i === files.length - 1;
            const name = f.path.split('/').pop() || f.path;
            return (
              <div
                key={f.path}
                className={`px-3 py-1.5 text-xs font-mono whitespace-nowrap flex items-center gap-1.5 border-r border-[#3e4451] ${
                  isActive ? 'bg-[#282c34] text-[#abb2bf]' : 'bg-[#21252b] text-[#5c6370]'
                }`}
              >
                {isActive && <Loader2 className="w-3 h-3 animate-spin text-accent" />}
                {!isActive && <PixelCheck size={10} />}
                {name}
              </div>
            );
          })}
        </div>
      )}

      {files.length > 0 && (
        <div className="px-3 py-1 text-[10px] text-[#5c6370] font-mono border-b border-[#3e4451]">
          {files[files.length - 1]!.path}
        </div>
      )}

      <pre
        ref={containerRef}
        className="flex-1 overflow-auto p-4 text-xs font-mono leading-relaxed whitespace-pre-wrap break-all scrollbar-thin"
      >
        {currentContent || (
          <span className="text-[#5c6370] italic">Waiting for code…</span>
        )}
        <span className="inline-block w-2 h-4 bg-accent/70 animate-pulse ml-0.5" />
      </pre>
    </div>
  );
}
