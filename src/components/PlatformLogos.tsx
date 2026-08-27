import { motion } from "framer-motion";

const platforms = [
  {
    name: "Lovable",
    logo: (
      <svg viewBox="0 0 24 24" className="w-6 h-6">
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="#FF6B6B"/>
      </svg>
    ),
  },
  {
    name: "Replit",
    logo: (
      <svg viewBox="0 0 32 32" className="w-6 h-6">
        <path d="M7 5.5C7 4.67 7.67 4 8.5 4h7C16.33 4 17 4.67 17 5.5v7c0 .83-.67 1.5-1.5 1.5h-7C7.67 14 7 13.33 7 12.5v-7z" fill="#F26207"/>
        <path d="M17 12.5c0-.83.67-1.5 1.5-1.5h5c.83 0 1.5.67 1.5 1.5v7c0 .83-.67 1.5-1.5 1.5h-5c-.83 0-1.5-.67-1.5-1.5v-7z" fill="#F26207" opacity="0.7"/>
        <path d="M7 19.5c0-.83.67-1.5 1.5-1.5h7c.83 0 1.5.67 1.5 1.5v7c0 .83-.67 1.5-1.5 1.5h-7C7.67 28 7 27.33 7 26.5v-7z" fill="#F26207" opacity="0.5"/>
      </svg>
    ),
  },
  {
    name: "Bolt",
    logo: (
      <svg viewBox="0 0 24 24" className="w-6 h-6">
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" fill="#7C3AED"/>
      </svg>
    ),
  },
  {
    name: "Cursor",
    logo: (
      <svg viewBox="0 0 24 24" className="w-6 h-6">
        <path d="M5 3l14 9-14 9V3z" fill="#00D1FF"/>
        <path d="M13 12l6 8h-5l-3-4-3 4H3l6-8" fill="#00D1FF" opacity="0.6"/>
      </svg>
    ),
  },
  {
    name: "Vercel",
    logo: (
      <svg viewBox="0 0 24 24" className="w-6 h-6">
        <path d="M12 2L2 19.5h20L12 2z" fill="currentColor" className="text-foreground"/>
      </svg>
    ),
  },
  {
    name: "GitHub",
    logo: (
      <svg viewBox="0 0 24 24" className="w-6 h-6">
        <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" fill="currentColor" className="text-foreground"/>
      </svg>
    ),
  },
];

/** Animated platform logos flowing into SUMMON, used on landing page and import modal */
export function PlatformFlow({ compact = false }: { compact?: boolean }) {
  const size = compact ? 44 : 60;
  const gap = compact ? 12 : 20;

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Platform logos row */}
      <div className="flex items-center justify-center flex-wrap" style={{ gap }}>
        {platforms.map((p, i) => (
          <motion.div
            key={p.name}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1, duration: 0.4 }}
            className="relative group"
          >
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.3 }}
              style={{ width: size, height: size }}
              className="rounded-xl border border-border bg-secondary/80 flex items-center justify-center cursor-default hover:border-accent/50 transition-colors"
              style-pixelated="true"
            >
              {p.logo}
            </motion.div>
            {/* Label, always visible */}
            <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[11px] font-medium text-muted-foreground whitespace-nowrap">
              {p.name}
            </span>
          </motion.div>
        ))}
      </div>

      {/* Flowing dots */}
      <motion.div
        className="flex flex-col items-center gap-1.5"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
      >
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            animate={{ opacity: [0.15, 1, 0.15], scale: [0.8, 1.1, 0.8] }}
            transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
            className="w-2 h-2 rounded-full bg-accent"
          />
        ))}
      </motion.div>

      {/* SUMMON target */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.9, type: "spring" }}
        className="px-8 py-4 rounded-2xl bg-accent text-accent-foreground font-pixel font-bold text-xl shadow-[0_0_40px_rgba(249,115,22,0.25)]"
      >
        SUMMON
      </motion.div>
    </div>
  );
}

/** Platform data for the landing page marquee */
export const platformLogos = platforms.map((p) => ({
  name: p.name,
  Logo: () => <div className="[&_svg]:w-5 [&_svg]:h-5">{p.logo}</div>,
}));

/** Inline row of platform logos for compact use (import modal header, etc.) */
export function PlatformRow() {
  return (
    <div className="flex items-center gap-2">
      {platforms.map((p) => (
        <div
          key={p.name}
          className="w-8 h-8 rounded-lg border border-border bg-secondary/60 flex items-center justify-center [&_svg]:w-4 [&_svg]:h-4"
          title={p.name}
        >
          {p.logo}
        </div>
      ))}
    </div>
  );
}
