import { LockedAction } from "@/components/access/LockedAction";
import { useState } from "react";
import { motion } from "framer-motion";
import { Search, ArrowRight, Zap, ZapOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link, useNavigate } from "@/lib/router-compat";
import { toast } from "sonner";
import { useDevelopers } from "@/hooks/useDevelopers";
import { useCreateHelpRequest } from "@/hooks/useHelpRequests";
import { useDevBadges } from "@/hooks/useChallenges";
import { BadgeRow } from "@/components/DevBadges";
import { PixelCalendar, PixelShield, PixelLightning } from "@/components/PixelIcons";
import RetainerPanel from "@/components/RetainerPanel";
import TierBadgeComponent from "@/components/TierBadge";
import { type DevTier } from "@/lib/pricing";

function DevBadgeRow({ devId }: { devId: string }) {
  const { data: badges } = useDevBadges(devId);
  if (!badges?.length) return null;
  return <div className="mb-3"><BadgeRow badges={badges} size={14} /></div>;
}

const fade = { hidden: { opacity: 0, y: 12 }, visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.04, duration: 0.4 } }) };

// Skill category chips for filtering
const SKILL_CATEGORIES = [
  { label: "All", value: "all" },
  { label: "Frontend", value: "frontend", skills: ["React", "Vue", "Next.js", "TypeScript", "CSS", "Tailwind", "HTML", "React Native", "Flutter", "Swift"] },
  { label: "Backend", value: "backend", skills: ["Node.js", "Python", "Go", "FastAPI", "PostgreSQL"] },
  { label: "AI / ML", value: "ai", skills: ["AI/ML", "ML", "PyTorch", "LLMs"] },
  { label: "DevOps", value: "devops", skills: ["AWS", "Docker", "Kubernetes", "Terraform", "CI/CD", "Vercel", "Firebase"] },
  { label: "Mobile", value: "mobile", skills: ["React Native", "Flutter", "Swift", "Mobile"] },
  { label: "Design", value: "design", skills: ["Figma", "CSS", "Tailwind"] },
];

// Use real TierBadge from component
function TierBadge({ tier }: { tier?: DevTier }) {
  return <TierBadgeComponent tier={tier || 'verified'} size="sm" />;
}

// Fake activity sparkline
function ActivitySparkline({ devId }: { devId: string }) {
  // Generate deterministic "activity" from dev ID hash
  const hash = devId.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const bars = Array.from({ length: 12 }, (_, i) => {
    const val = ((hash * (i + 1) * 7) % 100);
    return Math.max(15, Math.min(95, val));
  });
  const summons = (hash % 20) + 3;
  
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-end gap-px h-4">
        {bars.map((h, i) => (
          <div
            key={i}
            className="w-1 rounded-full bg-accent/40"
            style={{ height: `${h}%`, opacity: 0.3 + (i / bars.length) * 0.7 }}
          />
        ))}
      </div>
      <span className="text-[10px] text-muted-foreground">{summons} summons</span>
    </div>
  );
}

// Signature taglines based on skills
function getTagline(dev: any): string {
  const skills = (dev.skills || []).map((s: string) => s.toLowerCase());
  if (skills.includes("react") && skills.includes("typescript")) return "Ships production React fast";
  if (skills.includes("ml") || skills.includes("pytorch") || skills.includes("llms")) return "Makes AI actually work";
  if (skills.includes("go") || skills.includes("kubernetes")) return "Infra that scales to millions";
  if (skills.includes("react native") || skills.includes("flutter") || skills.includes("swift")) return "Native apps, pixel perfect";
  if (skills.includes("figma") || skills.includes("css")) return "Designs that convert";
  if (skills.includes("python") || skills.includes("fastapi")) return "Clean APIs, zero tech debt";
  if (skills.includes("vue") || skills.includes("graphql")) return "Full-stack, end to end";
  if (skills.includes("node.js") || skills.includes("aws")) return "Backend you can trust";
  return "Ready to build";
}

export default function Marketplace() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [onlineOnly, setOnlineOnly] = useState(false);
  const [sortBy, setSortBy] = useState("relevance");
  const [activeCategory, setActiveCategory] = useState("all");
  const { data: developers, isLoading } = useDevelopers(onlineOnly || undefined);
  const [retainerFilter, setRetainerFilter] = useState(false);
  const [retainerDev, setRetainerDev] = useState<{ id: string; name: string; rate: number } | null>(null);
  const createHelpRequest = useCreateHelpRequest();

  let filtered = (developers || []).filter(d => {
    const matchesSearch = search === "" || (d.full_name || "").toLowerCase().includes(search.toLowerCase()) || (d.skills || []).some((s: string) => s.toLowerCase().includes(search.toLowerCase()));
    const matchesRetainer = !retainerFilter || (d as any).accepts_retainers;
    const matchesCategory = activeCategory === "all" || (() => {
      const cat = SKILL_CATEGORIES.find(c => c.value === activeCategory);
      if (!cat?.skills) return true;
      return (d.skills || []).some((s: string) => cat.skills!.includes(s));
    })();
    return matchesSearch && matchesRetainer && matchesCategory;
  });

  if (sortBy === "rating") filtered.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
  else if (sortBy === "price-low") filtered.sort((a, b) => a.hourly_rate - b.hourly_rate);
  else if (sortBy === "price-high") filtered.sort((a, b) => b.hourly_rate - a.hourly_rate);

  // Featured devs (top 2 by rating) get larger cards
  const featuredIds = new Set(
    [...filtered].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)).slice(0, 2).map(d => d.id)
  );

  const handleSummon = async (devId: string) => {
    try {
      await createHelpRequest.mutateAsync({ developer_id: devId, credits_offered: 50 });
      toast.success("Help request sent!");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <div className="p-4 md:p-10 max-w-[1200px] mx-auto pb-20 md:pb-10 overflow-x-hidden">
      {/* Header */}
      <motion.div initial="hidden" animate="visible" variants={fade} custom={0} className="mb-8">
        <h1 className="font-pixel text-xl md:text-3xl font-bold mb-1 text-foreground">Summon a Developer</h1>
        <p className="text-muted-foreground text-sm">Vetted engineers, ready now. Pick your specialist.</p>
      </motion.div>

      {/* Category chips */}
      <motion.div initial="hidden" animate="visible" variants={fade} custom={1} className="flex gap-2 mb-5 overflow-x-auto pb-1">
        {SKILL_CATEGORIES.map(cat => (
          <button
            key={cat.value}
            onClick={() => setActiveCategory(cat.value)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
              activeCategory === cat.value
                ? "bg-accent text-white"
                : "bg-card border border-border text-muted-foreground hover:border-accent/50 hover:text-foreground"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </motion.div>

      {/* Search + filters */}
      <motion.div initial="hidden" animate="visible" variants={fade} custom={2} className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or skill..." className="pl-11 rounded-full py-3" />
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
            <Switch checked={onlineOnly} onCheckedChange={setOnlineOnly} />
            Online
          </label>
          <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
            <Switch checked={retainerFilter} onCheckedChange={setRetainerFilter} />
            Retainers
          </label>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-[140px] rounded-full text-xs"><SelectValue placeholder="Sort" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="relevance">Relevance</SelectItem>
              <SelectItem value="rating">Top rated</SelectItem>
              <SelectItem value="price-low">Price: Low–High</SelectItem>
              <SelectItem value="price-high">Price: High–Low</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </motion.div>

      {isLoading ? (
        <div className="text-center py-20 text-muted-foreground">Loading developers...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-muted-foreground mb-2">No developers match your filters</p>
          <button onClick={() => { setSearch(""); setActiveCategory("all"); }} className="text-accent text-sm hover:underline">Clear filters</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 mb-10">
          {filtered.map((dev, i) => {
            const isFeatured = featuredIds.has(dev.id);
            return (
              <motion.div
                key={dev.id}
                initial="hidden"
                animate="visible"
                variants={fade}
                custom={i + 3}
                className={`group relative rounded-xl border border-border bg-card p-3 sm:p-5 cursor-pointer transition-all duration-300
                  hover:border-accent/50 hover:shadow-[0_0_30px_rgba(249,115,22,0.08)]
                  ${isFeatured ? "sm:col-span-2 lg:col-span-1 ring-1 ring-accent/20" : ""}
                `}
                onClick={() => navigate(`/dev/${dev.id}`)}
              >
                {/* Summoning glow on hover */}
                <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{ background: "radial-gradient(ellipse at 50% 0%, rgba(249,115,22,0.06) 0%, transparent 70%)" }} />

                {/* Featured badge */}
                {isFeatured && (
                  <div className="absolute -top-2.5 left-4 px-2.5 py-0.5 bg-accent text-white text-[10px] font-bold rounded-full">
                    TOP RATED
                  </div>
                )}

                {/* Avatar + name + tagline */}
                <div className="flex items-start gap-3 mb-2 relative z-10">
                  <div className="relative shrink-0">
                    <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center overflow-hidden ring-2 ring-transparent group-hover:ring-accent/30 transition-all">
                      {dev.avatar_url ? (
                        <img src={dev.avatar_url} alt={dev.display_name || "Developer avatar"} className="w-full h-full object-cover" />
                      ) : (
                        <span className="font-pixel text-accent text-sm font-bold">{(dev.full_name || "??").split(" ").map((n: string) => n[0]).join("")}</span>
                      )}
                    </div>
                    <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-card ${dev.is_online ? "bg-emerald-500" : "bg-white/20"}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="font-semibold text-sm text-foreground block truncate">{dev.full_name || "Developer"}</span>
                    <span className="text-xs text-muted-foreground italic block truncate">{getTagline(dev)}</span>
                  </div>
                  {dev.is_online && (
                    <span className="shrink-0 text-[10px] text-emerald-500 font-medium bg-emerald-500/10 px-2 py-0.5 rounded-full">
                      Online
                    </span>
                  )}
                </div>

                {/* Activity sparkline */}
                <div className="mb-1.5 relative z-10">
                  <ActivitySparkline devId={dev.id} />
                </div>

                {/* Skills, max 4 shown */}
                <div className="flex flex-wrap gap-1 mb-1.5 relative z-10">
                  {(dev.skills || []).slice(0, 4).map((s: string) => (
                    <span key={s} className="px-2 py-0.5 rounded-[0.25rem] text-[10px] font-medium bg-white/5 text-muted-foreground border border-white/5">{s}</span>
                  ))}
                  {(dev.skills || []).length > 4 && (
                    <span className="px-2 py-0.5 rounded-[0.25rem] text-[10px] text-white/30">+{dev.skills.length - 4}</span>
                  )}
                </div>

                <DevBadgeRow devId={dev.id} />

                {/* Tier + shields */}
                <div className="flex items-center gap-2 flex-wrap mb-1.5 relative z-10">
                  <TierBadge tier={(dev as any).tier} />
                  <div className="flex items-center gap-1">
                    <PixelShield size={10} />
                    <span className="text-[10px] text-muted-foreground">IP Safe</span>
                  </div>
                  {(dev as any).accepts_retainers && (
                    <div className="flex items-center gap-1">
                      <PixelCalendar size={10} />
                      <span className="text-[10px] text-accent font-medium">Retainer</span>
                    </div>
                  )}
                </div>

                {/* Footer: price + actions */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/50 relative z-10">
                  <span className="text-sm font-bold text-accent shrink-0">{dev.hourly_rate} cr/min</span>
                  <div className="flex gap-1.5 shrink-0 overflow-hidden">
                    {(dev as any).accepts_retainers && (
                      <Button size="sm" variant="outline" className="rounded-full border-accent/40 text-accent text-[11px] px-2.5 h-7 hover:bg-accent/10"
                        onClick={(e) => { e.stopPropagation(); setRetainerDev({ id: dev.id, name: dev.full_name || "Developer", rate: dev.hourly_rate }); }}>
                        Hire
                      </Button>
                    )}
                    <LockedAction label="Summoning a developer">
                      <Button size="sm" className="rounded-full bg-accent text-white hover:bg-accent/90 text-[11px] px-3 h-7 font-semibold"
                        onClick={(e) => { e.stopPropagation(); handleSummon(dev.id); }} disabled={createHelpRequest.isPending}>
                        <PixelLightning size={10} white /> <span className="ml-1">Summon</span>
                      </Button>
                    </LockedAction>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* CTA */}
      <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fade} custom={0}
        className="rounded-xl border border-accent/20 bg-accent/5 p-6 md:p-10 text-center mb-10">
        <h3 className="font-pixel text-xl md:text-2xl font-bold mb-2 text-foreground">Want to earn money building?</h3>
        <p className="text-muted-foreground text-sm mb-6">Go online. Get summoned. Build your reputation.</p>
        <Button className="rounded-full bg-accent text-white hover:bg-accent/90 font-semibold" asChild>
          <Link to="/dev-portal">Apply as a Developer <ArrowRight className="w-4 h-4 ml-1" /></Link>
        </Button>
      </motion.div>

      {retainerDev && (
        <RetainerPanel
          developerId={retainerDev.id}
          developerName={retainerDev.name}
          hourlyRate={retainerDev.rate}
          onClose={() => setRetainerDev(null)}
        />
      )}
    </div>
  );
}
