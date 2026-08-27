import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { PixelStar, PixelLightning } from "@/components/PixelIcons";

interface Props {
  developerName: string;
  sessionsCount: number;
  retainerMonths?: number;
  onHire?: () => void;
}

export default function HireFullTime({ developerName, sessionsCount, retainerMonths, onHire }: Props) {
  const showCard = sessionsCount >= 50 || (retainerMonths && retainerMonths >= 3);
  if (!showCard) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="editorial-card p-6 border-accent/30 bg-gradient-to-br from-accent/5 to-transparent"
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center shrink-0">
          <PixelStar size={20} />
        </div>
        <div className="flex-1">
          <h3 className="font-pixel text-sm font-bold text-foreground mb-1">
            Want to hire {developerName} full-time?
          </h3>
          <p className="text-xs text-muted-foreground mb-3">
            You've worked together on {sessionsCount}+ sessions. Skip the middleman, we'll connect you directly. No strings attached.
          </p>
          <div className="flex items-center gap-3">
            <Button size="sm" className="rounded-full bg-accent text-accent-foreground hover:opacity-90 gap-1.5" onClick={onHire}>
              <PixelLightning size={10} /> Hire Direct, 500 credits
            </Button>
            <span className="text-[10px] text-muted-foreground">One-time finder's fee</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
