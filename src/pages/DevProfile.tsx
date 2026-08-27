import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "@/lib/router-compat";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { BadgeIcon } from "@/components/DevBadges";
import { PixelLightning, PixelCheck, PixelChat, PixelChart, PixelCompass } from "@/components/PixelIcons";
import { useAuth } from "@/contexts/AuthContext";
import { Send, X, Globe, ExternalLink, Clock, Star } from "lucide-react";
import { toast } from "sonner";
import TierBadge from "@/components/TierBadge";

const anim = {
  hidden: { opacity: 0, y: 12 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.05, duration: 0.4 } }),
};

function useDevProfileData(id: string) {
  return useQuery({
    queryKey: ["dev-profile", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("public_profiles" as any)
        .select("*")
        .eq("id", id)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });
}

function useDevBadges(id: string) {
  return useQuery({
    queryKey: ["dev-badges", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("dev_badges")
        .select("*")
        .eq("developer_id", id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });
}

function useDevAttempts(id: string) {
  return useQuery({
    queryKey: ["dev-attempts", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("challenge_attempts")
        .select("*, challenge:challenges(title, skill, difficulty)")
        .eq("developer_id", id)
        .order("created_at", { ascending: false })
        .limit(20);
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });
}

function useDevReviews(id: string) {
  return useQuery({
    queryKey: ["dev-reviews", id],
    queryFn: async () => {
      // Try to fetch from help_requests with ratings
      const { data, error } = await supabase
        .from("help_requests")
        .select("id, description, client_rating, client_review, created_at, requester:profiles!help_requests_requester_id_fkey(full_name, avatar_url)")
        .eq("developer_id", id)
        .not("client_rating", "is", null)
        .order("created_at", { ascending: false })
        .limit(10);
      if (error) return [];
      return data || [];
    },
    enabled: !!id,
  });
}

function IntegrityMeter({ attempts }: { attempts: any[] }) {
  if (!attempts || attempts.length === 0) {
    return (
      <div className="text-center py-4">
        <p className="text-sm text-muted-foreground">No challenge attempts yet</p>
      </div>
    );
  }

  const totalAttempts = attempts.length;
  const cleanAttempts = attempts.filter(a => !a.flagged).length;
  const totalPastes = attempts.reduce((sum, a) => sum + (a.paste_count || 0), 0);
  const totalFocusLost = attempts.reduce((sum, a) => sum + (a.focus_lost_count || 0), 0);
  const passedCount = attempts.filter(a => a.passed).length;
  const integrityScore = Math.round((cleanAttempts / totalAttempts) * 100);

  const color = integrityScore >= 90 ? "text-emerald-400" : integrityScore >= 70 ? "text-yellow-400" : "text-red-400";
  const bg = integrityScore >= 90 ? "bg-emerald-400" : integrityScore >= 70 ? "bg-yellow-400" : "bg-red-400";
  const label = integrityScore >= 90 ? "Excellent" : integrityScore >= 70 ? "Fair" : "Poor";

  return (
    <div>
      <div className="text-center mb-4">
        <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Integrity Score</p>
        <p className={`font-pixel text-4xl font-bold ${color}`}>{integrityScore}%</p>
        <p className={`text-sm font-medium ${color}`}>{label}</p>
      </div>
      <div className="w-full h-3 bg-muted rounded-full overflow-hidden mb-4">
        <div className={`h-full rounded-full ${bg} transition-all`} style={{ width: `${integrityScore}%` }} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 rounded-lg bg-secondary/50 text-center">
          <p className="font-pixel text-lg font-bold text-foreground">{passedCount}/{totalAttempts}</p>
          <p className="text-xs text-muted-foreground">Challenges Passed</p>
        </div>
        <div className="p-3 rounded-lg bg-secondary/50 text-center">
          <p className="font-pixel text-lg font-bold text-foreground">{cleanAttempts}</p>
          <p className="text-xs text-muted-foreground">Clean Runs</p>
        </div>
        <div className="p-3 rounded-lg bg-secondary/50 text-center">
          <p className={`font-pixel text-lg font-bold ${totalPastes > 0 ? "text-red-400" : "text-emerald-400"}`}>{totalPastes}</p>
          <p className="text-xs text-muted-foreground">Total Pastes</p>
        </div>
        <div className="p-3 rounded-lg bg-secondary/50 text-center">
          <p className={`font-pixel text-lg font-bold ${totalFocusLost > 5 ? "text-red-400" : totalFocusLost > 0 ? "text-yellow-400" : "text-emerald-400"}`}>{totalFocusLost}</p>
          <p className="text-xs text-muted-foreground">Tab Switches</p>
        </div>
      </div>
    </div>
  );
}

/* ─── Direct Message Panel ─── */
function DirectMessagePanel({ devId, devName, onClose }: { devId: string; devName: string; onClose: () => void }) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    supabase
      .from("direct_messages")
      .select("*")
      .or(`and(sender_id.eq.${user.id},receiver_id.eq.${devId}),and(sender_id.eq.${devId},receiver_id.eq.${user.id})`)
      .order("created_at", { ascending: true })
      .then(({ data }) => {
        setMessages(data || []);
        setLoading(false);
      });

    const channel = supabase
      .channel(`dm:${user.id}:${devId}`)
      .on("postgres_changes", {
        event: "INSERT",
        schema: "public",
        table: "direct_messages",
      }, (payload) => {
        const msg = payload.new as any;
        if (
          (msg.sender_id === user.id && msg.receiver_id === devId) ||
          (msg.sender_id === devId && msg.receiver_id === user.id)
        ) {
          setMessages((prev) => prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]);
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user, devId]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !user || sending) return;
    const content = input.trim();
    setInput("");
    setSending(true);
    const optimistic = { id: crypto.randomUUID(), sender_id: user.id, receiver_id: devId, content, created_at: new Date().toISOString(), read: false };
    setMessages((prev) => [...prev, optimistic]);
    const { error } = await supabase.from("direct_messages").insert({ sender_id: user.id, receiver_id: devId, content });
    if (error) {
      setMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
      toast.error("Failed to send message");
    }
    setSending(false);
  };

  return (
    <div className="flex flex-col h-full bg-background">
      <div className="h-12 border-b border-border bg-card flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-accent" />
          <span className="font-pixel text-sm font-bold text-foreground">Message {devName}</span>
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {loading && <p className="text-center text-sm text-muted-foreground">Loading...</p>}
        {!loading && messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <PixelChat size={32} className="mb-3" />
            <p className="font-pixel text-sm font-bold text-foreground mb-1">Start a conversation</p>
            <p className="text-xs text-muted-foreground">Send a message to {devName}</p>
          </div>
        )}
        {messages.map((msg) => {
          const isMe = msg.sender_id === user?.id;
          return (
            <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[75%] rounded-2xl px-3.5 py-2 text-sm whitespace-pre-wrap break-words ${
                isMe ? "bg-accent text-accent-foreground rounded-br-md" : "bg-card border border-border text-foreground rounded-bl-md"
              }`}>
                {msg.content}
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>
      <div className="p-3 border-t border-border bg-card">
        <div className="flex gap-2 items-end">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
            placeholder="Type a message..."
            rows={1}
            className="flex-1 resize-none rounded-xl border border-border bg-background px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-accent/50 max-h-[120px]"
          />
          <Button size="icon" className="rounded-full shrink-0 bg-accent text-accent-foreground hover:opacity-90" onClick={handleSend} disabled={!input.trim() || sending}>
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function DevProfile() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: profile, isLoading } = useDevProfileData(id || "");
  const { data: badges } = useDevBadges(id || "");
  const { data: attempts } = useDevAttempts(id || "");
  const { data: reviews } = useDevReviews(id || "");
  const [showDM, setShowDM] = useState(false);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <p className="text-muted-foreground">Developer not found.</p>
        <Button onClick={() => navigate("/marketplace")} variant="outline" className="rounded-full">Back to Developers</Button>
      </div>
    );
  }

  const p = profile as any;
  const rating = p.avg_rating ?? p.rating ?? 0;
  const jobsCompleted = p.total_completed_jobs ?? p.total_sessions ?? 0;

  return (
    <div className="p-4 md:p-10 max-w-[900px] mx-auto pb-20 md:pb-10">
      {/* Back */}
      <motion.div initial="hidden" animate="visible" variants={anim} custom={0}>
        <button onClick={() => navigate(-1)} className="text-xs text-muted-foreground hover:text-foreground mb-4 flex items-center gap-1">
          ← Back
        </button>
      </motion.div>

      {/* Header Card */}
      <motion.div initial="hidden" animate="visible" variants={anim} custom={1} className="editorial-card p-6 md:p-8 mb-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          {/* Avatar */}
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-accent/10 flex items-center justify-center overflow-hidden">
              {p.avatar_url ? (
                <img src={p.avatar_url} alt={p.display_name || "Developer avatar"} className="w-full h-full object-cover" />
              ) : (
                <span className="font-pixel text-accent text-2xl font-bold">
                  {(p.full_name || "??").split(" ").map((w: string) => w[0]).join("")}
                </span>
              )}
            </div>
            <span className={`absolute bottom-1 right-1 w-4 h-4 rounded-full border-2 border-card ${p.is_online ? "bg-emerald-500" : "bg-muted-foreground/40"}`} />
          </div>

          {/* Info */}
          <div className="flex-1 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
              <h1 className="font-pixel text-xl md:text-2xl font-bold text-foreground">{p.full_name || "Developer"}</h1>
              <TierBadge tier={p.tier || "verified"} size="sm" />
            </div>
            <div className="flex items-center justify-center sm:justify-start gap-2 mb-2">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map(s => (
                  <Star key={s} className={`w-4 h-4 ${s <= Math.round(rating) ? "text-yellow-500 fill-yellow-500" : "text-muted-foreground/30"}`} />
                ))}
                <span className="text-sm text-muted-foreground ml-1">{rating ? Number(rating).toFixed(1) : "-"}</span>
              </div>
              {p.is_online && <span className="text-xs text-emerald-400 font-medium">Online</span>}
            </div>
            {p.bio && <p className="text-sm text-muted-foreground mb-3">{p.bio}</p>}

            {/* Skills */}
            <div className="flex flex-wrap gap-1.5 justify-center sm:justify-start mb-3">
              {(p.skills || []).map((s: string) => (
                <span key={s} className="pill-tag text-xs">{s}</span>
              ))}
            </div>

            {/* Stats Row */}
            <div className="flex items-center gap-4 justify-center sm:justify-start text-sm">
              <span className="font-pixel font-bold text-accent">Platform priced</span>
              <span className="text-muted-foreground flex items-center gap-1">
                <PixelCheck size={12} /> {jobsCompleted} jobs
              </span>
              {p.avg_response_time > 0 && (
                <span className="text-muted-foreground flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {Math.round(p.avg_response_time / 60)}m avg
                </span>
              )}
            </div>

            {/* External Links */}
            <div className="flex items-center gap-3 mt-3 justify-center sm:justify-start">
              {p.portfolio_url && (
                <a href={p.portfolio_url} target="_blank" rel="noopener noreferrer" className="text-xs text-muted-foreground hover:text-accent transition-colors flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5" /> Portfolio
                </a>
              )}
              {p.github_url && (
                <a href={p.github_url} target="_blank" rel="noopener noreferrer" className="text-xs text-muted-foreground hover:text-accent transition-colors flex items-center gap-1">
                  <ExternalLink className="w-3.5 h-3.5" /> GitHub
                </a>
              )}
              {p.linkedin_url && (
                <a href={p.linkedin_url} target="_blank" rel="noopener noreferrer" className="text-xs text-muted-foreground hover:text-accent transition-colors flex items-center gap-1">
                  <ExternalLink className="w-3.5 h-3.5" /> LinkedIn
                </a>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-row sm:flex-col gap-2 w-full sm:w-auto flex-wrap justify-center sm:justify-start">
            <Button className="rounded-full bg-accent text-accent-foreground hover:opacity-90 font-pixel gap-2">
              <PixelLightning size={14} white /> Summon This Dev
            </Button>
            {user && user.id !== id && (
              <Button
                variant="outline"
                className="rounded-full text-xs border-accent text-accent gap-1.5"
                onClick={() => setShowDM(true)}
              >
                <PixelChat size={12} /> Message
              </Button>
            )}
            {p.accepts_retainers && (
              <Button variant="outline" className="rounded-full text-xs border-accent text-accent">
                Hire Monthly
              </Button>
            )}
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Badges */}
        <motion.div initial="hidden" animate="visible" variants={anim} custom={2} className="editorial-card p-6">
          <h2 className="font-pixel text-sm font-bold text-foreground mb-4 flex items-center gap-2">
            <PixelCheck size={14} /> Skill Badges
          </h2>
          {badges && badges.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {badges.map((badge: any) => (
                <div key={badge.id} className="p-3 rounded-lg bg-accent/5 border border-accent/20 text-center">
                  <BadgeIcon tier={badge.tier} size={28} />
                  <p className="font-pixel text-xs font-bold text-foreground mt-2">{badge.skill}</p>
                  <p className="text-[10px] text-accent capitalize">{badge.tier}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">No badges earned yet</p>
          )}
        </motion.div>

        {/* Integrity Score */}
        <motion.div initial="hidden" animate="visible" variants={anim} custom={3} className="editorial-card p-6">
          <h2 className="font-pixel text-sm font-bold text-foreground mb-4 flex items-center gap-2">
            <PixelCompass size={14} /> Integrity
          </h2>
          <IntegrityMeter attempts={attempts || []} />
        </motion.div>
      </div>

      {/* Reviews from Clients */}
      {reviews && reviews.length > 0 && (
        <motion.div initial="hidden" animate="visible" variants={anim} custom={4} className="editorial-card p-6 mt-6">
          <h2 className="font-pixel text-sm font-bold text-foreground mb-4 flex items-center gap-2">
            <PixelChart size={14} /> Client Reviews ({reviews.length})
          </h2>
          <div className="space-y-3 max-h-[60vh] overflow-y-auto">
            {reviews.map((review: any) => (
              <div key={review.id} className="p-4 rounded-lg bg-secondary/50">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center overflow-hidden">
                      {review.requester?.avatar_url ? (
                        <img src={review.requester.avatar_url} alt="Reviewer avatar" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-xs font-bold text-accent">
                          {(review.requester?.full_name || "?")[0]}
                        </span>
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{review.requester?.full_name || "Client"}</p>
                      <p className="text-[10px] text-muted-foreground">{new Date(review.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map(s => (
                      <Star key={s} className={`w-3 h-3 ${s <= (review.client_rating || 0) ? "text-yellow-500 fill-yellow-500" : "text-muted-foreground/30"}`} />
                    ))}
                  </div>
                </div>
                {review.client_review && (
                  <p className="text-sm text-muted-foreground">{review.client_review}</p>
                )}
                {review.description && (
                  <p className="text-xs text-muted-foreground/60 mt-1">Job: {review.description}</p>
                )}
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Challenge History */}
      <motion.div initial="hidden" animate="visible" variants={anim} custom={5} className="editorial-card p-6 mt-6">
        <h2 className="font-pixel text-sm font-bold text-foreground mb-4">Challenge History</h2>
        {attempts && attempts.length > 0 ? (
          <div className="space-y-2">
            {(() => {
              const bestByChallenge = new Map<string, any>();
              for (const a of attempts) {
                const cid = a.challenge_id;
                const existing = bestByChallenge.get(cid);
                if (!existing || (a.score > existing.score) || (a.passed && !existing.passed)) {
                  bestByChallenge.set(cid, a);
                }
              }
              const totalAttempts = new Map<string, number>();
              for (const a of attempts) {
                totalAttempts.set(a.challenge_id, (totalAttempts.get(a.challenge_id) || 0) + 1);
              }
              return Array.from(bestByChallenge.values()).map((a: any) => (
                <div key={a.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                  <div className="flex items-center gap-3">
                    <span className={`w-2.5 h-2.5 rounded-full ${a.passed ? "bg-emerald-500" : "bg-red-500"}`} />
                    <div>
                      <p className="text-sm font-medium text-foreground">{a.challenge?.title || "Challenge"}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{a.challenge?.skill}</span>
                        <span className="capitalize">{a.challenge?.difficulty}</span>
                        <span>{Math.floor((a.time_taken_seconds || 0) / 60)}:{((a.time_taken_seconds || 0) % 60).toString().padStart(2, "0")}</span>
                        {(totalAttempts.get(a.challenge_id) || 0) > 1 && (
                          <span className="text-muted-foreground/60">{totalAttempts.get(a.challenge_id)} attempts</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-right">
                    <div>
                      <p className={`font-pixel text-sm font-bold ${a.passed ? "text-emerald-400" : "text-red-400"}`}>
                        {a.score}/100
                      </p>
                      {a.flagged && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-yellow-500/20 text-yellow-400">flagged</span>
                      )}
                    </div>
                    {!a.flagged && a.passed && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400">clean</span>
                    )}
                  </div>
                </div>
              ));
            })()}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-4">No challenge attempts yet</p>
        )}
      </motion.div>

      {/* DM Slide-out */}
      <AnimatePresence>
        {showDM && id && profile && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[70] bg-black/30"
              onClick={() => setShowDM(false)}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed top-0 right-0 bottom-0 w-full md:w-[400px] z-[71] bg-background border-l border-border shadow-2xl"
            >
              <DirectMessagePanel devId={id} devName={(profile as any).full_name || "Developer"} onClose={() => setShowDM(false)} />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
