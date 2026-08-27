import { useState } from "react";
import { motion } from "framer-motion";
import { PixelHeart, PixelCalendar, PixelLightning } from "@/components/PixelIcons";
import FavoriteDevs from "@/components/FavoriteDevs";
import RetainerDashboard from "@/components/RetainerDashboard";
import SummonModal from "@/components/SummonModal";

const fade = { hidden: { opacity: 0, y: 12 }, visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.05, duration: 0.4 } }) };

export default function MyDevs() {
  const [tab, setTab] = useState<"favorites" | "retainers">("favorites");
  const [summonDevId, setSummonDevId] = useState<string | null>(null);
  const [showSummon, setShowSummon] = useState(false);

  const handleReSummon = (devId: string, _devName: string) => {
    setSummonDevId(devId);
    setShowSummon(true);
  };

  return (
    <div className="p-4 md:p-10 max-w-[1200px] mx-auto">
      <motion.div initial="hidden" animate="visible" variants={fade} custom={0} className="mb-6">
        <h1 className="font-pixel text-xl md:text-3xl font-bold text-foreground mb-1">My Devs</h1>
        <p className="text-muted-foreground text-sm">Your favorite developers and active retainers.</p>
      </motion.div>

      {/* Tabs */}
      <motion.div initial="hidden" animate="visible" variants={fade} custom={1} className="flex gap-2 mb-6">
        <button
          onClick={() => setTab("favorites")}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all ${
            tab === "favorites" ? "bg-accent text-accent-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"
          }`}
        >
          <PixelHeart size={12} /> Favorites
        </button>
        <button
          onClick={() => setTab("retainers")}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all ${
            tab === "retainers" ? "bg-accent text-accent-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"
          }`}
        >
          <PixelCalendar size={12} /> Retainers
        </button>
      </motion.div>

      <motion.div initial="hidden" animate="visible" variants={fade} custom={2}>
        {tab === "favorites" ? (
          <FavoriteDevs onReSummon={handleReSummon} />
        ) : (
          <RetainerDashboard />
        )}
      </motion.div>

      {showSummon && (
        <SummonModal
          onClose={() => setShowSummon(false)}
          projectId={null}
        />
      )}
    </div>
  );
}
