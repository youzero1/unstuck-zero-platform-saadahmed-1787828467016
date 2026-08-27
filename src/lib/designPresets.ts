export interface DesignConfig {
  style?: string;
  colorPalette?: string;
  layoutStyle?: string;
  inspirationUrls?: string[];
  inspirationNotes?: string;
}

export const STYLE_PRESETS: Record<string, {
  label: string;
  description: string;
  fonts: string;
  colors: string;
  borderRadius: string;
  componentStyle: string;
}> = {
  "Modern Minimal": {
    label: "Modern Minimal",
    description: "Clean lines, lots of whitespace, subtle shadows",
    fonts: "Inter for body, Inter for headings",
    colors: "Neutral palette, white, slate-50, slate-900, single accent color",
    borderRadius: "rounded-lg (8px)",
    componentStyle: "Subtle borders, light shadows, no gradients, thin dividers",
  },
  "Bold & Playful": {
    label: "Bold & Playful",
    description: "Vibrant colors, rounded shapes, fun animations",
    fonts: "Plus Jakarta Sans for body, Poppins for headings",
    colors: "Bright palette, vivid purples, pinks, yellows, electric blues",
    borderRadius: "rounded-2xl (16px), pill buttons",
    componentStyle: "Bold fills, playful shadows, subtle gradients, bouncy hover effects",
  },
  "Corporate Professional": {
    label: "Corporate Professional",
    description: "Trustworthy, structured, enterprise-grade feel",
    fonts: "Source Sans Pro for body, Lexend for headings",
    colors: "Navy, white, light gray, blue accent",
    borderRadius: "rounded-md (6px)",
    componentStyle: "Clean borders, structured grids, subtle hover states, icon-heavy",
  },
  "Editorial Magazine": {
    label: "Editorial Magazine",
    description: "Typography-driven, asymmetric layouts, dramatic spacing",
    fonts: "Libre Baskerville for body, Playfair Display for headings",
    colors: "Black, white, warm gray, single editorial accent (burgundy/forest green)",
    borderRadius: "rounded-none to rounded-xs (0-4px)",
    componentStyle: "Large type contrasts, editorial grids, generous margins, underline links",
  },
  "Dark & Moody": {
    label: "Dark & Moody",
    description: "Dark backgrounds, neon accents, glass morphism",
    fonts: "DM Sans for body, Space Grotesk for headings",
    colors: "slate-900/950 base, cyan/violet/emerald neon accents, glass overlays",
    borderRadius: "rounded-xl (12px)",
    componentStyle: "Glass/blur effects, subtle glow, dark cards with light borders, gradient accents",
  },
  "Retro/Vintage": {
    label: "Retro/Vintage",
    description: "Warm tones, textured feel, nostalgic charm",
    fonts: "Lora for body, DM Serif Display for headings",
    colors: "Cream, amber, burnt orange, forest green, charcoal",
    borderRadius: "rounded-lg (8px) with occasional rounded-full badges",
    componentStyle: "Warm shadows, subtle textures, vintage-inspired borders, serif typography",
  },
};

export const COLOR_PALETTES: Record<string, { name: string; colors: string[] }> = {
  "Ocean Breeze": { name: "Ocean Breeze", colors: ["#0ea5e9", "#38bdf8", "#7dd3fc", "#e0f2fe", "#0c4a6e"] },
  "Sunset Glow": { name: "Sunset Glow", colors: ["#f97316", "#fb923c", "#fbbf24", "#fef3c7", "#9a3412"] },
  "Forest": { name: "Forest", colors: ["#16a34a", "#4ade80", "#86efac", "#f0fdf4", "#14532d"] },
  "Royal Purple": { name: "Royal Purple", colors: ["#8b5cf6", "#a78bfa", "#c4b5fd", "#ede9fe", "#4c1d95"] },
  "Rose Gold": { name: "Rose Gold", colors: ["#e11d48", "#fb7185", "#fecdd3", "#fff1f2", "#881337"] },
  "Monochrome": { name: "Monochrome", colors: ["#18181b", "#3f3f46", "#71717a", "#d4d4d8", "#f4f4f5"] },
};

export const LAYOUT_STYLES: Record<string, { label: string; description: string }> = {
  "Dashboard (sidebar)": { label: "Dashboard (sidebar)", description: "Side nav, content area, data-heavy" },
  "Landing Page (scroll)": { label: "Landing Page (scroll)", description: "Hero → features → CTA, scroll-based" },
  "Marketplace (grid)": { label: "Marketplace (grid)", description: "Grid of cards, filters, search" },
  "Mobile App (tabs)": { label: "Mobile App (tabs)", description: "Bottom tabs, swipe views, mobile-first" },
};

export function buildDesignSystemPrompt(config: DesignConfig): string {
  if (!config.style && !config.colorPalette && !config.layoutStyle) return "";

  const parts: string[] = ["## DESIGN SYSTEM (User's chosen style, follow this closely)\n"];

  const preset = config.style ? STYLE_PRESETS[config.style] : undefined;
  if (preset) {
    parts.push(`**Visual Style**: ${preset.label}, ${preset.description}`);
    parts.push(`**Fonts**: Use ${preset.fonts} (import from Google Fonts)`);
    parts.push(`**Colors**: ${preset.colors}`);
    parts.push(`**Border Radius**: ${preset.borderRadius}`);
    parts.push(`**Component Style**: ${preset.componentStyle}`);
  }

  const palette = config.colorPalette ? COLOR_PALETTES[config.colorPalette] : undefined;
  if (palette) {
    parts.push(`**Color Palette**: ${palette.name}, use these colors: ${palette.colors.join(", ")}`);
  }

  if (config.layoutStyle) {
    const layout = LAYOUT_STYLES[config.layoutStyle];
    if (layout) {
      parts.push(`**Layout**: ${layout.label}, ${layout.description}`);
    }
  }

  if (config.inspirationUrls && config.inspirationUrls.length > 0) {
    parts.push(`**Inspiration References**: ${config.inspirationUrls.join(", ")}`);
  }

  if (config.inspirationNotes) {
    parts.push(`**Design Notes**: ${config.inspirationNotes}`);
  }

  parts.push("\nApply this design system to ALL generated code. Make the output look unique and polished, not generic.");

  return parts.join("\n");
}
