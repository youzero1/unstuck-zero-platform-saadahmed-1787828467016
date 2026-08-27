import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { UserPlus, ClipboardList, Video, Users, ArrowRight, ArrowLeft } from "lucide-react";

/**
 * A short walk through that runs before the application form. It thanks the
 * person for showing up, then explains exactly what happens next so nobody is
 * surprised by the account step or the video.
 */

const STEPS = [
  {
    kicker: "Thank you",
    title: "Thanks for putting your hand up",
    body:
      "Ambassadors are how SUMMON reaches builders in real rooms, on real campuses, in real cities. Before you start, here is exactly what the next few minutes look like.",
    icon: Users,
  },
  {
    kicker: "Step 1",
    title: "Create your free account",
    body:
      "Your application is linked to an account so we can unlock the Ambassador Center for you the moment you are approved. It takes under a minute and we bring you straight back to this form.",
    icon: UserPlus,
  },
  {
    kicker: "Step 2",
    title: "Complete the short form",
    body:
      "Who you are, where you are, the community you can reach, and the first event you would host. Three screens, no long essays.",
    icon: ClipboardList,
  },
  {
    kicker: "Step 3",
    title: "Record a quick video intro",
    body:
      "A short clip so we can meet the human behind the application. Record it right in the browser, no uploads or editing needed.",
    icon: Video,
  },
  {
    kicker: "Step 4",
    title: "Follow us while you wait",
    body:
      "We review on a rolling basis. Applicants who are active in the community get placement priority, so following along genuinely helps your case.",
    icon: Users,
  },
] as const;

export default function AmbassadorApplyIntro({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  const step = STEPS[i]!;
  const Icon = step.icon;
  const last = i === STEPS.length - 1;

  return (
    <div className="mt-8 border-2 border-border bg-card">
      <div className="flex gap-1 border-b-2 border-border">
        {STEPS.map((s, n) => (
          <div key={s.title} className={`h-1 flex-1 ${n <= i ? "bg-accent" : "bg-border"}`} aria-hidden />
        ))}
      </div>

      <div className="p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={step.title}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28 }}
          >
            <div className="flex h-12 w-12 items-center justify-center border-2 border-accent bg-accent/10 text-accent">
              <Icon size={22} />
            </div>
            <p className="mt-5 font-pixel text-xs uppercase tracking-[0.2em] text-accent">{step.kicker}</p>
            <h2 className="mt-2 font-pixel text-2xl font-bold md:text-3xl">{step.title}</h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">{step.body}</p>
          </motion.div>
        </AnimatePresence>

        <div className="mt-8 flex items-center justify-between">
          <Button
            variant="ghost"
            className="rounded-none font-pixel text-xs"
            onClick={() => (i === 0 ? onDone() : setI(i - 1))}
          >
            {i === 0 ? "Skip intro" : (<><ArrowLeft size={14} className="mr-2" /> Back</>)}
          </Button>
          <Button
            onClick={() => (last ? onDone() : setI(i + 1))}
            className="rounded-none border-2 border-foreground bg-accent font-pixel text-accent-foreground"
          >
            {last ? "Start my application" : "Next"} <ArrowRight size={14} className="ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
}
