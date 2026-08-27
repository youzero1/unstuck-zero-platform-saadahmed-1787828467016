import { motion, AnimatePresence } from "framer-motion";
import { playClickSound } from "@/lib/sounds";

interface ChoiceBubblesProps {
  choices: string[];
  onSelect: (choice: string) => void;
  visible: boolean;
}

export default function ChoiceBubbles({ choices, onSelect, visible }: ChoiceBubblesProps) {
  const displayed = choices.slice(0, 6);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8, transition: { duration: 0.15 } }}
          className="flex flex-wrap gap-1.5 px-3 pt-2"
        >
          {displayed.map((choice, i) => (
            <motion.button
              key={choice}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.04, type: "spring", damping: 20, stiffness: 300 }}
              onClick={() => { playClickSound(); onSelect(choice); }}
              className="text-sm px-4 py-2 rounded-full border border-border bg-card hover:border-orange-500 hover:bg-orange-500/10 hover:text-orange-500 text-foreground transition-colors cursor-pointer"
            >
              {choice}
            </motion.button>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
