import { useState, useEffect } from "react";
import { useParams, useNavigate } from "@/lib/router-compat";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, ArrowLeft, FileCode, MessageSquare, Eye, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useSessionData } from "@/hooks/useSession";
import { useMarkComplete } from "@/hooks/useJobSession";
import SessionChat from "@/components/SessionChat";
import SharedCodeEditor from "@/components/SharedCodeEditor";
import ApprovalCard from "@/components/ApprovalCard";
import SessionControls from "@/components/SessionControls";
import PostSessionReview from "@/components/PostSessionReview";
import { PixelLightning, PixelCheck, PixelHammer, PixelCompass } from "@/components/PixelIcons";
import WorkPackPanel from "@/components/trust/WorkPackPanel";
import SessionSecurityReviewCard from "@/components/security/SessionSecurityReviewCard";

import WorkRecordTimeline from "@/components/trust/WorkRecordTimeline";

const REQUEST_TYPE_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  verify: { label: "Human Verify", color: "text-accent", bg: "bg-accent/15 border-accent/30" },
  tiny_fix: { label: "Tiny Fix", color: "text-orange-400", bg: "bg-orange-500/15 border-orange-500/30" },
  sprint: { label: "Guided Sprint", color: "text-purple-400", bg: "bg-purple-500/15 border-purple-500/30" },
  bug_fix: { label: "Bug Fix", color: "text-red-400", bg: "bg-red-500/15 border-red-500/30" },
  bug: { label: "Bug Fix", color: "text-red-400", bg: "bg-red-500/15 border-red-500/30" },
  feature_build: { label: "Feature Finish", color: "text-blue-400", bg: "bg-blue-500/15 border-blue-500/30" },
  feature: { label: "Feature", color: "text-blue-400", bg: "bg-blue-500/15 border-blue-500/30" },
  architecture: { label: "Guided Sprint", color: "text-purple-400", bg: "bg-purple-500/15 border-purple-500/30" },
  appstore: { label: "App Store", color: "text-emerald-400", bg: "bg-emerald-500/15 border-emerald-500/30" },
  uiux: { label: "UI/UX", color: "text-pink-400", bg: "bg-pink-500/15 border-pink-500/30" },
  performance: { label: "Performance", color: "text-yellow-400", bg: "bg-yellow-500/15 border-yellow-500/30" },
  integration: { label: "Integration", color: "text-cyan-400", bg: "bg-cyan-500/15 border-cyan-500/30" },
  deploy: { label: "Deploy", color: "text-emerald-400", bg: "bg-emerald-500/15 border-emerald-500/30" },
  general: { label: "General", color: "text-zinc-400", bg: "bg-zinc-500/15 border-zinc-500/30" },
};

type MobileTab = "chat" | "code" | "trust";
type RightPanel = "code" | "trust";

export default function Session() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const session = useSessionData(id || null);
  const [mobileTab, setMobileTab] = useState<MobileTab>("chat");
  const [rightPanel, setRightPanel] = useState<RightPanel>("code");
  const [showReview, setShowReview] = useState(false);
  const [showEndConfirm, setShowEndConfirm] = useState(false);
  const [endSummary, setEndSummary] = useState("");
  const markComplete = useMarkComplete();

  const {
    helpRequest,
    jobSession,
    sessionLoading,
    chat,
    participants,
    userRole,
    isConnected,
    files,
    activeFile,
    sharedCode,
    selectFile,
    updateCode,
    elapsed,
    formatTime,
  } = session;

  // Redirect if session is approved/completed
  useEffect(() => {
    if (jobSession?.status === 'approved' || jobSession?.status === 'auto_approved') {
      if (userRole === 'client') {
        setShowReview(true);
      }
    }
  }, [jobSession?.status, userRole]);

  const requestType = (helpRequest as any)?.request_type || 'general';
  const typeConfig = REQUEST_TYPE_CONFIG[requestType] || REQUEST_TYPE_CONFIG['general']!;
  const otherParticipant = participants.find(p => p.id !== user?.id);
  const bothOnline = participants.filter(p => p.isOnline).length >= 2;

  const handleEndSession = async () => {
    if (!jobSession || !endSummary.trim()) return;
    try {
      await markComplete.mutateAsync({ sessionId: jobSession.id, summary: endSummary });
      toast.success("Marked complete, waiting for client approval");
      setShowEndConfirm(false);
      setEndSummary("");
    } catch {
      toast.error("Failed to end session");
    }
  };

  if (sessionLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <span className="animate-spin w-6 h-6 border-2 border-accent border-t-transparent rounded-full" />
          <span className="text-sm text-muted-foreground font-pixel">Loading session...</span>
        </div>
      </div>
    );
  }

  if (!jobSession || !helpRequest) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <p className="font-pixel text-lg text-foreground mb-2">Session not found</p>
          <p className="text-sm text-muted-foreground mb-4">This session may have ended or doesn't exist.</p>
          <Button onClick={() => navigate('/dashboard')} variant="outline" className="rounded-full gap-2">
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const isPendingApproval = jobSession.status === 'pending_approval';

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {/* Header */}
      <header className="h-12 border-b border-border bg-card flex items-center justify-between px-4 shrink-0 z-20">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => navigate(userRole === 'developer' ? '/dev-portal' : '/builder')}
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>

          {/* Connection indicator */}
          <div className="flex items-center gap-1.5">
            <div className={`w-2 h-2 rounded-full ${bothOnline ? 'bg-emerald-500' : isConnected ? 'bg-yellow-500' : 'bg-zinc-500'} ${bothOnline ? 'animate-pulse' : ''}`} />
            <span className="text-xs text-muted-foreground hidden sm:inline">
              {bothOnline ? 'Both online' : isConnected ? 'Waiting...' : 'Connecting...'}
            </span>
          </div>

          {/* Type badge */}
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${typeConfig.bg} ${typeConfig.color} hidden sm:inline`}>
            {typeConfig.label}
          </span>
        </div>

        {/* Timer */}
        <div className="flex items-center gap-2">
          <Clock className="w-3.5 h-3.5 text-muted-foreground" />
          <span className="font-mono text-sm text-foreground tabular-nums">{formatTime()}</span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {otherParticipant && (
            <div className="flex items-center gap-1.5 mr-2 hidden sm:flex">
              <div className="w-6 h-6 rounded-full bg-secondary overflow-hidden flex items-center justify-center">
                {otherParticipant.avatar ? (
                  <img src={otherParticipant.avatar} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-[10px] font-bold">{otherParticipant.name[0]}</span>
                )}
              </div>
              <span className="text-xs text-muted-foreground">{otherParticipant.name}</span>
            </div>
          )}

          {userRole === 'developer' && jobSession.status === 'active' && (
            <Button
              onClick={() => setShowEndConfirm(true)}
              size="sm"
              className="rounded-full bg-accent text-white hover:opacity-90 gap-1.5 text-xs h-8"
            >
              <PixelCheck size={12} white /> End Session
            </Button>
          )}
        </div>
      </header>

      {/* Mobile tab bar */}
      <div className="md:hidden flex border-b border-border bg-card/50">
        {[
          { key: "chat" as const, label: "Chat", icon: MessageSquare },
          { key: "code" as const, label: "Code", icon: FileCode },
          { key: "trust" as const, label: "Trust", icon: ShieldCheck },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => {
              setMobileTab(tab.key);
              if (tab.key !== "chat") setRightPanel(tab.key);
            }}
            className={`flex-1 py-2.5 flex items-center justify-center gap-1.5 text-xs font-medium transition-colors ${
              mobileTab === tab.key
                ? "text-accent border-b-2 border-accent"
                : "text-muted-foreground"
            }`}
          >
            <tab.icon className="w-3.5 h-3.5" />
            {tab.label}
          </button>
        ))}
      </div>


      {/* Main content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Chat panel - desktop: left 40%, mobile: full when active */}
        <div className={`${mobileTab === "chat" ? "flex" : "hidden"} md:flex flex-col w-full md:w-[40%] md:min-w-[320px] md:max-w-[480px] border-r border-border relative`}>
          <SessionChat
            messages={chat.messages}
            onSend={(content, type) => chat.sendMessage(content, type)}
            isLoading={chat.isLoading}
            participants={participants}
          />

          {/* Session controls overlay at bottom of chat */}
          {(isPendingApproval || jobSession.status === 'active' || jobSession.status === 'revision') && (
            <div className="p-3 border-t border-border">
              {isPendingApproval && <ApprovalCard helpRequestId={id!} />}
              {(jobSession.status === 'active' || jobSession.status === 'revision') && userRole === 'developer' && (
                <SessionControls helpRequestId={id!} />
              )}
            </div>
          )}
        </div>

        {/* Code panel - desktop: right 60%, mobile: full when active */}
        <div className={`${mobileTab !== "chat" ? "flex" : "hidden"} md:flex flex-col flex-1 ${rightPanel === "code" ? "bg-zinc-950" : "bg-background"}`}>
          {/* Desktop panel switcher */}
          <div className="hidden md:flex items-center gap-1 border-b border-border bg-card/40 px-2 py-1.5 shrink-0">
            {([
              { key: "code" as const, label: "Code", icon: FileCode },
              { key: "trust" as const, label: "Trust", icon: ShieldCheck },
            ]).map(p => (
              <button
                key={p.key}
                onClick={() => setRightPanel(p.key)}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  rightPanel === p.key
                    ? "bg-accent/15 text-accent"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <p.icon className="w-3.5 h-3.5" />
                {p.label}
              </button>
            ))}
          </div>

          {rightPanel === "trust" ? (
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <SessionSecurityReviewCard sessionId={id ?? null} />
              <WorkPackPanel sessionId={id ?? null} canCreate={userRole === 'client'} />

              <WorkRecordTimeline sessionId={id ?? null} canIssueReceipt={userRole === 'client'} />
            </div>
          ) : (
            <>
              {/* File tabs */}
              {files.length > 0 && (
                <div className="flex items-center border-b border-zinc-800 bg-zinc-900/50 overflow-x-auto shrink-0">
                  {files.map(f => {
                    const name = f.path.split("/").pop() || f.path;
                    const isActive = f.path === activeFile;
                    return (
                      <button
                        key={f.path}
                        onClick={() => selectFile(f.path)}
                        className={`px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors border-b-2 ${
                          isActive
                            ? "text-accent border-accent bg-zinc-900"
                            : "text-zinc-500 border-transparent hover:text-zinc-300"
                        }`}
                      >
                        {name}
                      </button>
                    );
                  })}
                  {userRole === 'client' && (
                    <div className="ml-auto flex items-center gap-1 px-3 text-[10px] text-zinc-500">
                      <Eye className="w-3 h-3" /> View only
                    </div>
                  )}
                </div>
              )}

              {/* Editor */}
              <div className="flex-1 overflow-hidden">
                {activeFile ? (
                  <SharedCodeEditor
                    code={sharedCode}
                    filePath={activeFile}
                    onChange={updateCode}
                    readOnly={userRole === 'client'}
                  />
                ) : (
                  <div className="h-full flex items-center justify-center text-zinc-600">
                    <div className="text-center">
                      <FileCode className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="font-pixel text-sm">No files loaded</p>
                      <p className="text-xs text-zinc-500 mt-1">
                        {userRole === 'developer'
                          ? "Project files will appear here when available"
                          : "Your dev will start coding here"}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* End Session Modal */}
      <AnimatePresence>
        {showEndConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4"
            onClick={() => setShowEndConfirm(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              onClick={e => e.stopPropagation()}
              className="bg-card border border-border rounded-2xl p-6 w-full max-w-md"
            >
              <h3 className="font-pixel text-lg font-bold text-foreground mb-1">End Session</h3>
              <p className="text-sm text-muted-foreground mb-4">Describe what you completed for the client.</p>
              <textarea
                value={endSummary}
                onChange={e => setEndSummary(e.target.value)}
                placeholder="I fixed the responsive layout issue on the dashboard and..."
                className="w-full min-h-[100px] rounded-xl border border-border bg-background px-3 py-2 text-sm resize-none focus:outline-hidden focus:ring-1 focus:ring-accent/50 mb-4"
                autoFocus
              />
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1 rounded-full"
                  onClick={() => setShowEndConfirm(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleEndSession}
                  disabled={!endSummary.trim() || markComplete.isPending}
                  className="flex-1 rounded-full bg-accent text-white hover:opacity-90 gap-1.5"
                >
                  <PixelCheck size={12} white /> Submit & End
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Post-session review */}
      {showReview && otherParticipant && userRole === 'client' && (
        <PostSessionReview
          developerId={otherParticipant.id}
          developerName={otherParticipant.name}
          helpRequestId={id!}
          onClose={() => {
            setShowReview(false);
            navigate('/builder');
          }}
        />
      )}
    </div>
  );
}
