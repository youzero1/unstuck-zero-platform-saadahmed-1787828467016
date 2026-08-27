import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface TimelineNodeProps {
  number: number;
  title: string;
  icon: LucideIcon;
  side: "left" | "right";
}

export default function TimelineNode({
  number,
  title,
  icon: Icon,
  side,
}: TimelineNodeProps) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      initial={reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className={`relative flex w-full ${side === "right" ? "lg:justify-end" : "lg:justify-start"}`}
    >
      <div className="w-full lg:w-[calc(50%-2.5rem)]">
        <div className="rounded-lg border border-border bg-card p-4 shadow-xs transition-shadow hover:shadow-[0_4px_20px_rgba(0,0,0,0.06)]">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-accent/20 bg-accent/10 text-accent">
              <Icon className="h-4 w-4" />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-accent">
                {number.toString().padStart(2, "0")}
              </span>
              <h3 className="font-pixel text-base font-semibold leading-tight">{title}</h3>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
