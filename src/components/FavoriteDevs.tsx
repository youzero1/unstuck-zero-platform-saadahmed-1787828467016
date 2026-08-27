import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, X, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PixelHeart, PixelRepeat, PixelLightning } from "@/components/PixelIcons";
import { useFavoriteDevs, useRemoveFavorite } from "@/hooks/useFavoriteDevs";
import { useDevBadges } from "@/hooks/useChallenges";
import { BadgeRow } from "@/components/DevBadges";
import { toast } from "sonner";

function DevBadgeRow({ devId }: { devId: string }) {
  const { data: badges } = useDevBadges(devId);
  if (!badges?.length) return null;
  return <div className="mb-2"><BadgeRow badges={badges} size={12} /></div>;
}

const fade = {
  hidden: { opacity: 0, y: 12 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.05, duration: 0.4 } }),
};

function timeAgo(date: string | null) {
  if (!date) return "Never";
  const diff = Date.now() - new Date(date).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days}d ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

interface Props {
  onReSummon?: (devId: string, devName: string) => void;
  limit?: number;
  showViewAll?: boolean;
}

export default function FavoriteDevs({ onReSummon, limit, showViewAll }: Props) {
  const { data: favorites, isLoading } = useFavoriteDevs();
  const removeFavorite = useRemoveFavorite();

  const displayed = limit ? (favorites || []).slice(0, limit) : (favorites || []);

  if (isLoading) {
    return (
      <div className="text-center py-6 text-muted-foreground text-sm">Loading your devs...</div>
    );
  }

  if (!favorites?.length) {
    return (
      <div className="editorial-card p-8 text-center">
        <PixelHeart size={32} className="mx-auto mb-3" />
        <h3 className="font-pixel text-base font-bold text-foreground mb-1">No favorite devs yet</h3>
        <p className="text-sm text-muted-foreground">Complete your first dev session to start building your team</p>
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {displayed.map((fav: any, i: number) => {
          const dev = fav.developer;
          if (!dev) return null;
          return (
            <motion.div
              key={fav.id}
              initial="hidden"
              animate="visible"
              variants={fade}
              custom={i}
              className="editorial-card-hover p-5 relative group"
            >
              {/* Remove button */}
              <button
                onClick={async () => {
                  await removeFavorite.mutateAsync(dev.id);
                  toast("Removed from favorites");
                }}
                className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Dev info */}
              <div className="flex items-center gap-3 mb-3">
                <div className="relative">
                  <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center overflow-hidden">
                    {dev.avatar_url ? (
                      <img src={dev.avatar_url} alt={dev.display_name || "Developer avatar"} className="w-full h-full object-cover" />
                    ) : (
                      <span className="font-pixel text-accent text-xs font-bold">
                        {(dev.full_name || "??").split(" ").map((n: string) => n[0]).join("")}
                      </span>
                    )}
                  </div>
                  <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-card ${dev.is_online ? "bg-emerald-500" : "bg-muted-foreground/40"}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="font-semibold text-sm text-foreground block truncate">
                    {fav.nickname || dev.full_name || "Developer"}
                  </span>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                    <span>{dev.rating?.toFixed(1) ?? "-"}</span>
                    {dev.is_online && <span className="text-emerald-600 font-medium">Online</span>}
                  </div>
                </div>
              </div>

              <DevBadgeRow devId={dev.id} />

              {/* Stats */}
              <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
                <span className="flex items-center gap-1">
                  <PixelRepeat size={10} /> {fav.sessions_together} sessions
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {timeAgo(fav.last_session_at)}
                </span>
              </div>

              {/* Re-Summon button */}
              <Button
                size="sm"
                className="w-full rounded-full bg-accent text-accent-foreground hover:opacity-90 gap-1.5"
                onClick={() => onReSummon?.(dev.id, dev.full_name || "Developer")}
              >
                <PixelLightning size={12} /> Re-Summon
              </Button>
            </motion.div>
          );
        })}
      </div>

      {showViewAll && favorites.length > (limit || 0) && (
        <div className="text-center mt-4">
          <Button variant="ghost" size="sm" className="text-accent" asChild>
            <a href="/my-devs">View All ({favorites.length})</a>
          </Button>
        </div>
      )}
    </div>
  );
}
