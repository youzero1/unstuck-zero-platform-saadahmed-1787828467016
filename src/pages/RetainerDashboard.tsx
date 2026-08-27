import { useState, useRef, useEffect } from "react";
import { useParams } from "@/lib/router-compat";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, Clock, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/contexts/AuthContext";
import { useMyRetainers, useDevRetainers } from "@/hooks/useRetainers";
import {
  useRetainerRequests,
  useCreateRetainerRequest,
  useUpdateRetainerRequest,
  useRetainerRequestMessages,
  useSendRetainerMessage,
  RetainerRequest,
} from "@/hooks/useRetainerRequests";
import { toast } from "sonner";

const PRIORITY_COLORS: Record<string, string> = {
  normal: "bg-emerald-500",
  urgent: "bg-amber-500",
  fire: "bg-red-500",
};

const PRIORITY_LABELS: Record<string, string> = {
  normal: "Normal",
  urgent: "Urgent",
  fire: "Fire",
};

const STATUS_COLUMNS = ["queued", "in_progress", "done"] as const;
const STATUS_LABELS: Record<string, string> = {
  queued: "Queued",
  in_progress: "In Progress",
  done: "Done",
};

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

// --- Card Detail Slide-out ---
function CardDetail({
  request,
  isDev,
  onClose,
}: {
  request: RetainerRequest;
  isDev: boolean;
  onClose: () => void;
}) {
  const updateRequest = useUpdateRetainerRequest();
  const { data: messages } = useRetainerRequestMessages(request.id);
  const sendMessage = useSendRetainerMessage();
  const [msgInput, setMsgInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleStatusChange = async (status: string) => {
    try {
      await updateRequest.mutateAsync({ id: request.id, status });
      toast.success(`Status changed to ${STATUS_LABELS[status] || status}`);
    } catch {
      toast.error("Failed to update status");
    }
  };

  const handleSend = async () => {
    if (!msgInput.trim()) return;
    try {
      await sendMessage.mutateAsync({ request_id: request.id, content: msgInput.trim() });
      setMsgInput("");
    } catch {
      toast.error("Failed to send message");
    }
  };

  return (
    <motion.div
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ type: "spring", damping: 25, stiffness: 200 }}
      className="fixed inset-y-0 right-0 w-full max-w-md bg-background border-l border-border z-50 flex flex-col shadow-2xl"
    >
      {/* Header */}
      <div className="p-4 border-b border-border flex items-center gap-3">
        <button onClick={onClose} className="p-1 rounded-[0.25rem] hover:bg-secondary">
          <X size={18} />
        </button>
        <div className="flex-1 min-w-0">
          <h3 className="font-pixel text-sm font-bold text-foreground truncate">{request.title}</h3>
          <div className="flex items-center gap-2 mt-0.5">
            <span className={`w-2 h-2 rounded-full ${PRIORITY_COLORS[request.priority]}`} />
            <span className="text-xs text-muted-foreground">{PRIORITY_LABELS[request.priority]}</span>
            <span className="text-xs text-muted-foreground">·</span>
            <span className="text-xs text-muted-foreground">{STATUS_LABELS[request.status]}</span>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Description */}
        {request.description && (
          <div className="text-sm text-muted-foreground">{request.description}</div>
        )}

        {/* Hours */}
        <div className="flex gap-4 text-xs text-muted-foreground">
          {request.estimated_hours != null && (
            <span>Est: {request.estimated_hours}h</span>
          )}
          {request.actual_hours != null && (
            <span>Actual: {request.actual_hours}h</span>
          )}
        </div>

        {/* Status change (dev only) */}
        {isDev && request.status !== "done" && request.status !== "cancelled" && (
          <div className="flex gap-2">
            {request.status === "queued" && (
              <Button size="sm" variant="outline" onClick={() => handleStatusChange("in_progress")}>
                Start Work
              </Button>
            )}
            {request.status === "in_progress" && (
              <>
                <Button size="sm" variant="outline" onClick={() => handleStatusChange("done")}>
                  Mark Done
                </Button>
                <Button size="sm" variant="ghost" onClick={() => handleStatusChange("queued")}>
                  Back to Queue
                </Button>
              </>
            )}
            <Button size="sm" variant="ghost" className="text-red-500" onClick={() => handleStatusChange("cancelled")}>
              Cancel
            </Button>
          </div>
        )}

        {/* Chat */}
        <div className="border-t border-border pt-3">
          <h4 className="font-pixel text-xs font-bold text-foreground mb-2">Messages</h4>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {messages?.map((m) => (
              <div key={m.id} className="text-sm">
                <span className="font-medium text-foreground">{m.sender_id.slice(0, 6)}</span>
                <span className="text-muted-foreground ml-2">{m.content}</span>
                <span className="text-xs text-muted-foreground ml-2">{timeAgo(m.created_at)}</span>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>
      </div>

      {/* Message input */}
      <div className="p-3 border-t border-border flex gap-2">
        <Input
          placeholder="Type a message..."
          value={msgInput}
          onChange={(e) => setMsgInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          className="flex-1"
        />
        <Button size="icon" variant="ghost" onClick={handleSend} disabled={sendMessage.isPending}>
          <Send size={16} />
        </Button>
      </div>
    </motion.div>
  );
}

// --- Kanban Card ---
function KanbanCard({
  request,
  onClick,
}: {
  request: RetainerRequest;
  onClick: () => void;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      onClick={onClick}
      className="editorial-card editorial-card-hover p-3 cursor-pointer"
    >
      <div className="flex items-start gap-2">
        <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${PRIORITY_COLORS[request.priority]}`} />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground truncate">{request.title}</p>
          <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
            {request.estimated_hours != null && (
              <span className="flex items-center gap-0.5">
                <Clock size={10} /> {request.estimated_hours}h
              </span>
            )}
            <span>{timeAgo(request.created_at)}</span>
          </div>
        </div>
        <ChevronRight size={14} className="text-muted-foreground mt-1" />
      </div>
    </motion.div>
  );
}

// --- Main Page ---
export default function RetainerDashboardPage() {
  const { id } = useParams<{ id: string }>();
  const { user, profile } = useAuth();
  const { data: myRetainers } = useMyRetainers();
  const { data: devRetainers } = useDevRetainers();
  const { data: requests } = useRetainerRequests(id);
  const createRequest = useCreateRetainerRequest();

  const [selectedRequest, setSelectedRequest] = useState<RetainerRequest | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [priority, setPriority] = useState<"normal" | "urgent" | "fire">("normal");

  const isDev = profile?.['role'] === "developer";
  const allRetainers = [...(myRetainers || []), ...(devRetainers || [])];
  const retainer = allRetainers.find((r: any) => r.id === id) as any;

  const handleSubmit = async () => {
    if (!newTitle.trim() || !retainer || !user) return;
    try {
      await createRequest.mutateAsync({
        retainer_id: retainer.id,
        client_id: retainer.user_id,
        developer_id: retainer.developer_id,
        title: newTitle.trim(),
        priority,
      });
      setNewTitle("");
      setPriority("normal");
      toast.success("Request created");
    } catch {
      toast.error("Failed to create request");
    }
  };

  const groupedRequests = STATUS_COLUMNS.reduce((acc, status) => {
    acc[status] = (requests || []).filter((r) => r.status === status);
    return acc;
  }, {} as Record<string, RetainerRequest[]>);

  // Hours calculation
  const hoursUsed = retainer?.hours_used_this_period || 0;
  const hoursTotal = retainer?.hours_per_month || 1;
  const usagePercent = Math.min((hoursUsed / hoursTotal) * 100, 100);
  const renewDate = retainer?.current_period_end
    ? new Date(retainer.current_period_end).toLocaleDateString()
    : "-";

  const devInfo = isDev ? retainer?.client : retainer?.developer;

  if (!retainer) {
    return (
      <div className="p-10 text-center">
        <h2 className="font-pixel text-lg text-foreground">Retainer not found</h2>
        <p className="text-sm text-muted-foreground mt-1">This retainer may not exist or you don't have access.</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-pixel text-xl md:text-2xl font-bold text-foreground">
          Retainer with {devInfo?.full_name || "Developer"}
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          {retainer.status === "active" ? "Active" : retainer.status} · {hoursTotal}h/month
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Main content */}
        <div className="flex-1 min-w-0">
          {/* Quick Request Bar */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="editorial-card p-4 mb-6"
          >
            <div className="flex flex-col sm:flex-row gap-3">
              <Input
                placeholder="What do you need?"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                className="flex-1"
              />
              <div className="flex gap-1.5">
                {(["normal", "urgent", "fire"] as const).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPriority(p)}
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                      priority === p
                        ? "ring-2 ring-offset-2 ring-offset-background ring-accent scale-110"
                        : "opacity-50 hover:opacity-80"
                    }`}
                    title={PRIORITY_LABELS[p]}
                  >
                    <span className={`w-3 h-3 rounded-full ${PRIORITY_COLORS[p]}`} />
                  </button>
                ))}
              </div>
              <Button
                onClick={handleSubmit}
                disabled={!newTitle.trim() || createRequest.isPending}
                className="bg-accent hover:bg-accent/90 text-white font-medium"
              >
                Submit
              </Button>
            </div>
          </motion.div>

          {/* Kanban Board */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {STATUS_COLUMNS.map((status) => (
              <motion.div
                key={status}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: STATUS_COLUMNS.indexOf(status) * 0.1 }}
              >
                <h3 className="font-pixel text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">
                  {STATUS_LABELS[status]}{" "}
                  <span className="text-muted-foreground/50">({groupedRequests[status]?.length || 0})</span>
                </h3>
                <div className="space-y-2 min-h-[100px]">
                  <AnimatePresence>
                    {groupedRequests[status]?.map((req) => (
                      <KanbanCard
                        key={req.id}
                        request={req}
                        onClick={() => setSelectedRequest(req)}
                      />
                    ))}
                  </AnimatePresence>
                  {!groupedRequests[status]?.length && (
                    <div className="text-xs text-muted-foreground/40 text-center py-6">
                      No requests
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Sidebar */}
        <motion.div
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:w-64 shrink-0"
        >
          <div className="editorial-card p-4 space-y-4">
            {/* Hours Meter */}
            <div>
              <h4 className="font-pixel text-xs font-bold text-foreground mb-2">Hours This Period</h4>
              <Progress value={usagePercent} className="h-2 mb-1" />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{hoursUsed}h used</span>
                <span>{hoursTotal}h total</span>
              </div>
            </div>

            {/* Burn rate */}
            <div className="text-xs text-muted-foreground">
              <span className="font-medium text-foreground">Burn rate: </span>
              {requests?.filter((r) => r.status === "done" && r.actual_hours).length
                ? `~${(
                    (requests?.filter((r) => r.status === "done" && r.actual_hours)
                      .reduce((sum, r) => sum + (r.actual_hours || 0), 0) || 0) /
                    Math.max(requests?.filter((r) => r.status === "done").length || 1, 1)
                  ).toFixed(1)}h/request`
                : "No data yet"}
            </div>

            {/* Renewal */}
            <div className="text-xs text-muted-foreground">
              <span className="font-medium text-foreground">Renews: </span>
              {renewDate}
            </div>

            {/* Dev online indicator */}
            {devInfo && (
              <div className="flex items-center gap-2 text-xs">
                <span
                  className={`w-2 h-2 rounded-full ${
                    devInfo.is_online ? "bg-emerald-500" : "bg-muted-foreground/30"
                  }`}
                />
                <span className="text-muted-foreground">
                  {devInfo.full_name} is {devInfo.is_online ? "online" : "offline"}
                </span>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Slide-out detail */}
      <AnimatePresence>
        {selectedRequest && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black z-40"
              onClick={() => setSelectedRequest(null)}
            />
            <CardDetail
              request={selectedRequest}
              isDev={isDev}
              onClose={() => setSelectedRequest(null)}
            />
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
