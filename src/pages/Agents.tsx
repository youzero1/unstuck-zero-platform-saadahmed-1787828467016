import { useState } from "react";
import { motion } from "framer-motion";
import { Bot, Plus, Send, Rocket, Settings, Zap, GitBranch, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { useAgents, useCreateAgent, useUpdateAgent, useDeleteAgent } from "@/hooks/useAgents";

const testMessages = [
  { role: "user" as const, content: "I want a refund for order #12345", time: "3:01 PM" },
  { role: "agent" as const, content: "I found order #12345, a Pro subscription purchased 3 days ago for $29. Since it's within the 7-day refund window, I can process this immediately. Shall I proceed?", time: "3:01 PM" },
];

const fade = { hidden: { opacity: 0, y: 12 }, visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.05, duration: 0.4 } }) };

export default function Agents() {
  const [tab, setTab] = useState<"deployed" | "create" | "builder">("deployed");
  const { data: agents, isLoading } = useAgents();
  const createAgent = useCreateAgent();
  const updateAgent = useUpdateAgent();
  const deleteAgent = useDeleteAgent();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<string>("chatbot");

  const handleCreate = async () => {
    if (!name.trim()) return;
    try {
      await createAgent.mutateAsync({ name, description, type: type as any });
      toast.success("Agent created!");
      setName(""); setDescription(""); setType("chatbot");
      setTab("deployed");
    } catch (err: any) { toast.error(err.message); }
  };

  const handleToggleStatus = async (id: string, current: string) => {
    const next = current === 'active' ? 'paused' : 'active';
    try { await updateAgent.mutateAsync({ id, status: next }); } catch (err: any) { toast.error(err.message); }
  };

  const handleDelete = async (id: string) => {
    try { await deleteAgent.mutateAsync(id); toast.success("Agent deleted"); } catch (err: any) { toast.error(err.message); }
  };

  return (
    <div className="p-4 md:p-10 max-w-[1200px] mx-auto">
      <motion.div initial="hidden" animate="visible" variants={fade} custom={0} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 md:mb-10">
        <div>
          <h1 className="font-pixel text-xl md:text-3xl font-bold text-foreground">Agents</h1>
          <p className="text-muted-foreground text-sm mt-1">Create, deploy, and manage AI agents.</p>
        </div>
        <div className="flex gap-2 overflow-x-auto w-full sm:w-auto">
          <button onClick={() => setTab("deployed")} className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap min-h-[44px] ${tab === "deployed" ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:text-foreground"}`}>Deployed</button>
          <button onClick={() => setTab("builder")} className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap min-h-[44px] ${tab === "builder" ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:text-foreground"}`}><GitBranch className="w-4 h-4 inline mr-1" />Builder</button>
          <button onClick={() => setTab("create")} className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap min-h-[44px] ${tab === "create" ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:text-foreground"}`}><Plus className="w-4 h-4 inline mr-1" />Create</button>
        </div>
      </motion.div>

      {tab === "deployed" && (
        isLoading ? <div className="text-center py-10 text-muted-foreground">Loading agents...</div> :
        !agents?.length ? <div className="editorial-card p-10 text-center"><p className="text-muted-foreground">No agents yet. Create one to get started!</p></div> :
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
          {agents.map((agent, i) => (
            <motion.div key={agent.id} initial="hidden" animate="visible" variants={fade} custom={i + 1} className="editorial-card-hover p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center"><Bot className="w-5 h-5 text-accent" /></div>
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">{agent.name}</h3>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-semibold ${agent.status === "active" ? "text-emerald-600" : "text-muted-foreground"}`}>{agent.status}</span>
                    <span className="text-xs text-muted-foreground">· {agent.type}</span>
                  </div>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-4">{agent.description}</p>
              <div className="flex gap-2">
                <div className="flex items-center gap-2 flex-1">
                  <Switch checked={agent.status === 'active'} onCheckedChange={() => handleToggleStatus(agent.id, agent.status)} />
                  <span className="text-xs text-muted-foreground">{agent.status === 'active' ? 'Active' : 'Paused'}</span>
                </div>
                <Button size="sm" variant="outline" className="rounded-full" onClick={() => handleDelete(agent.id)}><Trash2 className="w-3 h-3" /></Button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {tab === "builder" && (
        <motion.div initial="hidden" animate="visible" variants={fade} custom={1} className="editorial-card p-8">
          <h2 className="font-pixel text-xl font-bold mb-6 text-foreground">Visual Agent Builder</h2>
          <div className="border-2 border-dashed border-border rounded-xl p-16 text-center">
            <div className="max-w-md mx-auto">
              <GitBranch className="w-12 h-12 text-accent/40 mx-auto mb-4" />
              <h3 className="font-pixel text-lg font-bold mb-2 text-foreground">Drag & Drop Flow Builder</h3>
              <p className="text-muted-foreground text-sm mb-6">Connect triggers, actions, and conditions to create powerful AI agent workflows visually.</p>
              <div className="flex justify-center gap-3">
                {["Trigger", "Process", "Decision", "Action", "Output"].map(node => (
                  <div key={node} className="px-3 py-2 rounded-lg bg-secondary text-xs font-medium text-muted-foreground border border-border">{node}</div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {tab === "create" && (
        <div className="grid lg:grid-cols-2 gap-8">
          <motion.div initial="hidden" animate="visible" variants={fade} custom={1} className="editorial-card p-8 space-y-5">
            <h2 className="font-pixel text-xl font-bold text-foreground">Create Agent</h2>
            <div className="space-y-2"><Label className="font-medium">Name</Label><Input placeholder="e.g. Support Bot" className="rounded-xl" value={name} onChange={e => setName(e.target.value)} /></div>
            <div className="space-y-2"><Label className="font-medium">Description</Label><Textarea placeholder="What does this agent do?" className="rounded-xl min-h-[80px]" value={description} onChange={e => setDescription(e.target.value)} /></div>
            <div className="space-y-2"><Label className="font-medium">Type</Label>
              <Select value={type} onValueChange={setType}><SelectTrigger className="rounded-xl"><SelectValue placeholder="Select type" /></SelectTrigger>
                <SelectContent><SelectItem value="chatbot">Chatbot</SelectItem><SelectItem value="workflow">Workflow</SelectItem><SelectItem value="assistant">Assistant</SelectItem><SelectItem value="custom">Custom</SelectItem></SelectContent>
              </Select>
            </div>
            <Button onClick={handleCreate} disabled={createAgent.isPending} className="w-full rounded-full bg-accent text-accent-foreground hover:opacity-90">
              <Rocket className="w-4 h-4 mr-2" /> {createAgent.isPending ? "Creating..." : "Deploy Agent"}
            </Button>
          </motion.div>

          <motion.div initial="hidden" animate="visible" variants={fade} custom={2} className="editorial-card flex flex-col">
            <div className="p-5 border-b border-border"><h2 className="font-pixel text-xl font-bold text-foreground">Test Chat</h2></div>
            <div className="flex-1 p-5 space-y-3 overflow-y-auto">
              {testMessages.map((msg, i) => (
                <div key={i} className={`max-w-[85%] ${msg.role === "user" ? "ml-auto" : ""}`}>
                  <div className={`rounded-2xl p-4 text-sm ${msg.role === "user" ? "bg-secondary" : "bg-accent/10 border border-accent/20"}`}>{msg.content}</div>
                  <span className="text-[10px] text-muted-foreground mt-1 block px-1">{msg.role === "user" ? "You" : "Agent"} · {msg.time}</span>
                </div>
              ))}
            </div>
            <div className="p-3 border-t border-border flex gap-2">
              <Input placeholder="Test your agent..." className="border-none shadow-none focus-visible:ring-0 bg-transparent" />
              <Button size="icon" className="rounded-full bg-accent text-accent-foreground hover:opacity-90"><Send className="w-4 h-4" /></Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
