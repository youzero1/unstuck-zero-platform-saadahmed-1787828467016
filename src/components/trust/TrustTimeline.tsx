import { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import {
  MousePointerClick,
  UserCheck,
  ShieldCheck,
  Code2,
  ReceiptText,
} from "lucide-react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import TimelineNode from "./TimelineNode";

const phases = [
  { number: 1, title: "You hit Summon when you are stuck", icon: MousePointerClick },
  { number: 2, title: "A vetted human developer joins you live", icon: UserCheck },
  { number: 3, title: "Accepting the task opts them into a smart contract covering NDA, IP assignment, and more", icon: ShieldCheck },
  { number: 4, title: "You work together and every step is logged", icon: Code2 },
  { number: 5, title: "You get a receipt anyone can check later", icon: ReceiptText },
];

export default function TrustTimeline() {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.85", "end 0.15"],
  });
  const scaleY = useSpring(scrollYProgress, {
    stiffness: 80,
    damping: 25,
    restDelta: 0.001,
  });

  return (
    <section ref={containerRef} className="relative py-16 md:py-24">
      <div className="mx-auto max-w-5xl px-6">
        <div className="mb-12 text-center md:mb-16">
          <h2 className="font-pixel text-3xl font-bold leading-tight md:text-4xl">
            What actually happens
          </h2>
        </div>

        <div className="relative">
          {/* Background line */}
          <div className="absolute bottom-0 left-8 top-0 w-px bg-border lg:left-1/2" />

          {/* Animated fill line */}
          {reduced ? (
            <div className="absolute bottom-0 left-8 top-0 w-px bg-accent lg:left-1/2" />
          ) : (
            <motion.div
              style={{ scaleY, transformOrigin: "top" }}
              className="absolute bottom-0 left-8 top-0 w-px bg-accent shadow-[0_0_12px_hsl(var(--accent)/0.5)] lg:left-1/2"
            />
          )}

          {/* Timeline items */}
          <div className="space-y-4">
            {phases.map((phase, i) => {
              const side = i % 2 === 0 ? "left" : "right";
              return (
                <div key={phase.number} className="relative">
                  {/* Center node marker */}
                  <div className="absolute left-8 top-4 z-20 -translate-x-1/2 lg:left-1/2">
                    <motion.div
                      initial={reduced ? { scale: 1 } : { scale: 0 }}
                      whileInView={{ scale: 1 }}
                      viewport={{ once: true, margin: "-80px" }}
                      transition={{ duration: 0.35, delay: 0.1 }}
                      className="flex h-4 w-4 items-center justify-center rounded-full border-2 border-accent bg-background"
                    >
                      <div className="h-1.5 w-1.5 rounded-full bg-accent" />
                    </motion.div>
                  </div>

                  <div className="pl-16 lg:pl-0">
                    <TimelineNode {...phase} side={side} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
