import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, ChevronDown, Code } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { ChatMessage } from "@/hooks/useChat";
import { SessionParticipant } from "@/hooks/useSession";

function timeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diff = Math.floor((now - then) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
}

interface Props {
  messages: ChatMessage[];
  onSend: (content: string, type?: 'text' | 'code') => void;
  isLoading: boolean;
  participants: SessionParticipant[];
  className?: string;
}

export default function SessionChat({ messages, onSend, isLoading, participants, className = "" }: Props) {
  const { user } = useAuth();
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [showScrollDown, setShowScrollDown] = useState(false);
  const [isCodeMode, setIsCodeMode] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    setShowScrollDown(el.scrollHeight - el.scrollTop - el.clientHeight > 100);
  };

  const handleSend = async () => {
    if (!input.trim() || isSending) return;
    const content = input;
    const type = isCodeMode ? 'code' as const : 'text' as const;
    setInput("");
    setIsCodeMode(false);
    setIsSending(true);
    try {
      await onSend(content, type);
    } catch {}
    setIsSending(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const isMe = (msg: ChatMessage) => msg.sender_id === user?.id;

  const getParticipant = (senderId: string) => participants.find(p => p.id === senderId);

  return (
    <div className={`flex flex-col h-full bg-background ${className}`}>
      {/* Messages */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-4 space-y-2"
      >
        {isLoading && (
          <div className="flex justify-center py-8">
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <span className="animate-spin w-4 h-4 border-2 border-accent border-t-transparent rounded-full" />
              Loading...
            </div>
          </div>
        )}

        {!isLoading && messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center opacity-50">
            <p className="font-pixel text-sm text-foreground">Session started</p>
            <p className="text-xs text-muted-foreground mt-1">Say hello to get started</p>
          </div>
        )}

        {messages.map((msg, i) => {
          const me = isMe(msg);
          const participant = getParticipant(msg.sender_id);
          const showAvatar = !me && (i === 0 || messages[i - 1]?.sender_id !== msg.sender_id);

          if (msg.type === "system") {
            return (
              <div key={msg.id} className="flex justify-center">
                <span className="text-[11px] text-muted-foreground bg-secondary/50 px-3 py-1 rounded-full">
                  {msg.content}
                </span>
              </div>
            );
          }

          const isCode = msg.type === "code" || msg.content.includes("```");

          return (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.12 }}
              className={`flex ${me ? "justify-end" : "justify-start"} gap-2`}
            >
              {!me && showAvatar && (
                <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center shrink-0 mt-1 overflow-hidden">
                  {participant?.avatar ? (
                    <img src={participant.avatar} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-[10px] font-bold text-foreground">
                      {(participant?.name || msg.sender_name || "D")[0]!.toUpperCase()}
                    </span>
                  )}
                </div>
              )}
              {!me && !showAvatar && <div className="w-6 shrink-0" />}
              <div className={`max-w-[85%] flex flex-col ${me ? "items-end" : "items-start"}`}>
                {showAvatar && !me && (
                  <span className="text-[10px] text-muted-foreground mb-0.5 ml-1">
                    {participant?.name || msg.sender_name || "Developer"}
                  </span>
                )}
                <div
                  className={`rounded-2xl px-3 py-1.5 text-sm whitespace-pre-wrap break-words ${
                    me
                      ? "bg-accent text-white rounded-br-sm"
                      : "bg-card border border-border text-foreground rounded-bl-sm"
                  } ${isCode ? "font-mono text-xs !rounded-lg bg-zinc-900 border-zinc-700 text-zinc-100 !px-3 !py-2" : ""}`}
                >
                  {msg.content}
                </div>
                <span className="text-[9px] text-muted-foreground/60 mt-0.5 mx-1">
                  {timeAgo(msg.created_at)}
                </span>
              </div>
            </motion.div>
          );
        })}

        <div ref={messagesEndRef} />
      </div>

      {/* Scroll to bottom */}
      <AnimatePresence>
        {showScrollDown && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })}
            className="absolute bottom-20 left-1/2 -translate-x-1/2 bg-card border border-border rounded-full p-1.5 shadow-lg z-10"
          >
            <ChevronDown className="w-3 h-3 text-foreground" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Input */}
      <div className="p-3 border-t border-border bg-card/50">
        {isCodeMode && (
          <div className="text-[10px] text-accent font-mono mb-1 px-1">Code snippet mode</div>
        )}
        <div className="flex gap-2 items-end">
          <button
            onClick={() => setIsCodeMode(!isCodeMode)}
            className={`shrink-0 p-2 rounded-lg transition-colors ${isCodeMode ? 'bg-accent/20 text-accent' : 'text-muted-foreground hover:text-foreground'}`}
          >
            <Code className="w-4 h-4" />
          </button>
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isCodeMode ? "Paste code..." : "Message..."}
            rows={1}
            className={`flex-1 resize-none rounded-xl border border-border bg-background px-3 py-2 text-sm focus:outline-hidden focus:ring-1 focus:ring-accent/50 max-h-[100px] ${isCodeMode ? 'font-mono text-xs' : ''}`}
            style={{ height: "auto" }}
            onInput={(e) => {
              const t = e.currentTarget;
              t.style.height = "auto";
              t.style.height = Math.min(t.scrollHeight, 100) + "px";
            }}
          />
          <Button
            size="icon"
            className="rounded-full shrink-0 h-8 w-8 bg-accent text-white hover:opacity-90"
            onClick={handleSend}
            disabled={!input.trim() || isSending}
          >
            <Send className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
