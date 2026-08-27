import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, X, Code, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useChat, ChatMessage } from "@/hooks/useChat";
import { useAuth } from "@/contexts/AuthContext";
import PixelMascot from "./PixelMascot";

function timeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diff = Math.floor((now - then) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

interface DevChatProps {
  helpRequestId: string;
  onClose: () => void;
}

export default function DevChat({ helpRequestId, onClose }: DevChatProps) {
  const { user } = useAuth();
  const { messages, sendMessage, isLoading, helpRequest } = useChat(helpRequestId);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [showScrollDown, setShowScrollDown] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Track scroll position for "scroll to bottom" button
  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 100;
    setShowScrollDown(!atBottom);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSend = async () => {
    if (!input.trim() || isSending) return;
    const content = input;
    setInput("");
    setIsSending(true);
    try {
      await sendMessage(content);
    } catch {
      // Message was removed from optimistic list already
    }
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

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="h-12 border-b border-border bg-card flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-pixel text-sm font-bold text-foreground">Dev Chat</span>
          {helpRequest?.description && (
            <span className="text-xs text-muted-foreground truncate max-w-[200px]">
             , {helpRequest.description.replace(/^\[\w+\]\s*/, '')}
            </span>
          )}
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* Messages */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-4 space-y-3 relative"
      >
        {isLoading && (
          <div className="flex justify-center py-8">
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <span className="animate-spin w-4 h-4 border-2 border-accent border-t-transparent rounded-full" />
              Loading messages...
            </div>
          </div>
        )}

        {!isLoading && messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <PixelMascot size="lg" mood="waving" className="mb-4" />
            <p className="font-pixel text-sm font-bold text-foreground mb-1">Waiting for your developer...</p>
            <p className="text-xs text-muted-foreground">Say hello to get started!</p>
          </div>
        )}

        {messages.map((msg, i) => {
          const me = isMe(msg);
          const showAvatar = !me && (i === 0 || messages[i - 1]?.sender_id !== msg.sender_id);

          if (msg.type === "system") {
            return (
              <div key={msg.id} className="flex justify-center">
                <span className="text-[11px] text-muted-foreground bg-secondary px-3 py-1 rounded-full">
                  {msg.content}
                </span>
              </div>
            );
          }

          return (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.15 }}
              className={`flex ${me ? "justify-end" : "justify-start"} gap-2`}
            >
              {!me && showAvatar && (
                <div className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center shrink-0 mt-1">
                  <span className="text-xs font-bold text-foreground">
                    {(msg.sender_name || "D")[0]!.toUpperCase()}
                  </span>
                </div>
              )}
              {!me && !showAvatar && <div className="w-7 shrink-0" />}
              <div className={`max-w-[75%] flex flex-col ${me ? "items-end" : "items-start"}`}>
                {showAvatar && !me && (
                  <span className="text-[11px] text-muted-foreground mb-0.5 ml-1">
                    {msg.sender_name || "Developer"}
                  </span>
                )}
                <div
                  className={`rounded-2xl px-3.5 py-2 text-sm whitespace-pre-wrap break-words ${
                    me
                      ? "bg-accent text-accent-foreground rounded-br-md"
                      : "bg-card border border-border text-foreground rounded-bl-md"
                  } ${msg.type === "code" ? "font-mono text-xs bg-secondary" : ""}`}
                >
                  {msg.content}
                </div>
                <span className="text-[10px] text-muted-foreground mt-0.5 mx-1">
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
            onClick={scrollToBottom}
            className="absolute bottom-20 left-1/2 -translate-x-1/2 bg-card border border-border rounded-full p-2 shadow-lg z-10"
          >
            <ChevronDown className="w-4 h-4 text-foreground" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Input */}
      <div className="p-3 border-t border-border bg-card">
        <div className="flex gap-2 items-end">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            rows={1}
            className="flex-1 resize-none rounded-xl border border-border bg-background px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-accent/50 max-h-[120px]"
            style={{ height: "auto" }}
            onInput={(e) => {
              const t = e.currentTarget;
              t.style.height = "auto";
              t.style.height = Math.min(t.scrollHeight, 120) + "px";
            }}
          />
          <Button
            size="icon"
            className="rounded-full shrink-0 bg-accent text-accent-foreground hover:opacity-90"
            onClick={handleSend}
            disabled={!input.trim() || isSending}
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
