import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Database, Copy, Check, ChevronDown, ChevronUp, Loader2, Sparkles, Table2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import PixelMascot from "@/components/PixelMascot";
import { PixelDatabase, PixelLightning } from "@/components/PixelIcons";
import { useProjectDatabase } from "@/hooks/useProjectDatabase";

interface DatabasePanelProps {
  projectId: string | null;
  projectName?: string;
  onClose: () => void;
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        toast.success(`${label} copied!`);
        setTimeout(() => setCopied(false), 2000);
      }}
      className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-secondary hover:bg-secondary/80 text-xs text-muted-foreground hover:text-foreground transition-colors"
    >
      {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
      <span className="truncate max-w-[180px] font-mono">{text}</span>
    </button>
  );
}

export default function DatabasePanel({ projectId, projectName, onClose }: DatabasePanelProps) {
  const { database, isLoading, isProvisioning, isGeneratingSchema, provision, generateSchema } = useProjectDatabase(projectId);
  const [schemaInput, setSchemaInput] = useState("");
  const [showSchema, setShowSchema] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  if (!projectId) return null;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex flex-col h-full bg-card border-r border-border overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-border shrink-0">
        <div className="flex items-center gap-2">
          <PixelDatabase size={16} />
          <span className="font-pixel text-sm font-bold text-green-400">DATABASE</span>
        </div>
        <button onClick={onClose} className="p-1 rounded-[0.25rem] hover:bg-secondary transition-colors">
          <X className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
          </div>
        ) : !database ? (
          /* No database yet, show provision CTA */
          <div className="flex flex-col items-center text-center py-6 space-y-4">
            <PixelMascot size="lg" mood="waving" />
            <div>
              <h3 className="font-pixel text-sm font-bold text-foreground mb-1">Add a Real Database</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                One click and your app gets a full Supabase database with auth, real-time, and storage. I'll wire everything up automatically.
              </p>
            </div>
            <Button
              onClick={() => provision(projectName)}
              disabled={isProvisioning}
              className="bg-green-500 hover:bg-green-600 text-white font-medium text-sm gap-2 w-full"
            >
              {isProvisioning ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Provisioning...
                </>
              ) : (
                <>
                  <Database className="w-4 h-4" />
                  Add Database, Free
                </>
              )}
            </Button>
            <p className="text-[10px] text-muted-foreground">
              Creates a Supabase project with PostgreSQL, Auth, and APIs
            </p>
          </div>
        ) : database.status === 'provisioning' ? (
          /* Provisioning in progress */
          <div className="flex flex-col items-center text-center py-6 space-y-4">
            <PixelMascot size="lg" mood="building" />
            <div>
              <h3 className="font-pixel text-sm font-bold text-foreground mb-1">Setting Up Your Database</h3>
              <p className="text-xs text-muted-foreground">This takes about 60 seconds...</p>
            </div>
            <div className="w-full space-y-2">
              <div className="h-2 bg-secondary rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-green-500 rounded-full"
                  initial={{ width: "5%" }}
                  animate={{ width: "90%" }}
                  transition={{ duration: 60, ease: "easeOut" }}
                />
              </div>
              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="w-3 h-3 animate-spin" />
                <span>Provisioning PostgreSQL, Auth, APIs...</span>
              </div>
            </div>
          </div>
        ) : database.status === 'ready' ? (
          /* Database ready */
          <>
            {/* Status badge */}
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-green-500/10 border border-green-500/20">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs font-medium text-green-400">Database Active</span>
              <span className="text-[10px] text-muted-foreground ml-auto">{database.region}</span>
            </div>

            {/* Summon confirmation */}
            <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-accent/5 border border-accent/10">
              <PixelMascot size="sm" mood="happy" className="shrink-0 mt-0.5" />
              <p className="text-xs text-foreground leading-relaxed">
                <span className="font-bold text-accent">Database ready!</span> I'll wire your app to it automatically. Just build normally and I'll connect to Supabase.
              </p>
            </div>

            {/* Connection details */}
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="flex items-center justify-between w-full px-3 py-2 rounded-lg bg-secondary/50 hover:bg-secondary text-xs font-medium text-foreground transition-colors"
            >
              <span>Connection Details</span>
              {showDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
            <AnimatePresence>
              {showDetails && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="space-y-2 overflow-hidden"
                >
                  <div className="space-y-1.5 px-1">
                    <label className="text-[10px] text-muted-foreground uppercase tracking-wider">Project URL</label>
                    <CopyButton text={database.supabase_url} label="URL" />
                  </div>
                  <div className="space-y-1.5 px-1">
                    <label className="text-[10px] text-muted-foreground uppercase tracking-wider">Anon Key</label>
                    <CopyButton text={database.anon_key} label="Anon key" />
                  </div>
                  <div className="space-y-1.5 px-1">
                    <label className="text-[10px] text-muted-foreground uppercase tracking-wider">Project Ref</label>
                    <CopyButton text={database.supabase_project_ref} label="Project ref" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Schema Designer */}
            <div className="border-t border-border pt-3 space-y-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                <span className="text-xs font-medium text-foreground">AI Schema Designer</span>
              </div>
              <p className="text-[10px] text-muted-foreground">
                Describe your data model and I'll create the tables, relationships, and security policies.
              </p>
              <textarea
                value={schemaInput}
                onChange={(e) => setSchemaInput(e.target.value)}
                placeholder="e.g. A todo app with users, projects, and tasks. Tasks have title, description, status (todo/in-progress/done), and due date."
                className="w-full h-20 px-3 py-2 rounded-lg border border-border bg-secondary text-xs resize-none focus:outline-hidden focus:ring-1 focus:ring-purple-400/50 placeholder:text-muted-foreground"
              />
              <Button
                onClick={async () => {
                  if (!schemaInput.trim()) return;
                  const result = await generateSchema(schemaInput.trim());
                  if (result) {
                    setSchemaInput("");
                    setShowSchema(true);
                  }
                }}
                disabled={isGeneratingSchema || !schemaInput.trim()}
                className="w-full bg-purple-500 hover:bg-purple-600 text-white text-xs gap-2"
                size="sm"
              >
                {isGeneratingSchema ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Generating Schema...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    Generate & Execute Schema
                  </>
                )}
              </Button>
            </div>

            {/* Table viewer */}
            {database.schema && database.schema.length > 0 && (
              <div className="border-t border-border pt-3 space-y-2">
                <button
                  onClick={() => setShowSchema(!showSchema)}
                  className="flex items-center gap-2 w-full text-left"
                >
                  <Table2 className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="text-xs font-medium text-foreground">Tables ({database.schema.length})</span>
                  {showSchema ? <ChevronUp className="w-3 h-3 ml-auto" /> : <ChevronDown className="w-3 h-3 ml-auto" />}
                </button>
                <AnimatePresence>
                  {showSchema && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="space-y-2 overflow-hidden"
                    >
                      {database.schema.map((table) => (
                        <div key={table.table_name} className="rounded-lg bg-secondary/50 border border-border p-2">
                          <div className="flex items-center gap-1.5 mb-1.5">
                            <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                            <span className="text-xs font-mono font-medium text-foreground">{table.table_name}</span>
                          </div>
                          <div className="space-y-0.5">
                            {table.columns.map((col) => (
                              <div key={col.column_name} className="flex items-center gap-2 text-[10px]">
                                <span className="font-mono text-muted-foreground">{col.column_name}</span>
                                <span className="text-purple-400/70">{col.data_type}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* AI awareness indicator */}
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-accent/5 border border-accent/10">
              <PixelLightning size={12} />
              <span className="text-[10px] text-accent font-medium">AI builder knows your schema</span>
            </div>
          </>
        ) : (
          /* Error state */
          <div className="flex flex-col items-center text-center py-6 space-y-3">
            <PixelMascot size="lg" mood="confused" />
            <p className="text-xs text-destructive">Something went wrong. Try again?</p>
            <Button onClick={() => provision(projectName)} size="sm" variant="outline" className="text-xs">
              Retry Provisioning
            </Button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
