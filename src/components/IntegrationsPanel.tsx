import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X } from "lucide-react";
import {
  PixelKey,
  PixelDatabase,
  PixelChat,
  PixelCard,
  PixelChart,
  PixelMail,
  PixelMoon,
  PixelImage,
} from "@/components/PixelIcons";

interface Integration {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  prompt: string;
  color: string;
}

const integrations: Integration[] = [
  {
    id: "google-login",
    name: "Google Login",
    description: "OAuth sign-in & profiles",
    icon: <PixelKey size={20} />,
    prompt:
      "Add Google OAuth login with a sign-in button, user profile display, and session management using Supabase Auth",
    color: "text-blue-400",
  },
  {
    id: "database",
    name: "Database",
    description: "Supabase data layer",
    icon: <PixelDatabase size={20} />,
    prompt:
      "Add a data storage layer with Supabase. Include a form to add items, a list view to display them, and delete functionality. Use localStorage as fallback.",
    color: "text-green-400",
  },
  {
    id: "ai-chat",
    name: "AI Chat",
    description: "Chat widget with AI",
    icon: <PixelChat size={20} />,
    prompt:
      "Add an AI-powered chat widget to the app. Include a floating chat bubble in the bottom-right, expandable chat window with message history, and simulated AI responses.",
    color: "text-purple-400",
  },
  {
    id: "payments",
    name: "Payments",
    description: "Stripe checkout form",
    icon: <PixelCard size={20} />,
    prompt:
      "Add a Stripe-style payment form with card input fields, amount display, and a checkout button with loading state and success confirmation.",
    color: "text-yellow-400",
  },
  {
    id: "analytics",
    name: "Analytics",
    description: "Charts & metrics",
    icon: <PixelChart size={20} />,
    prompt:
      "Add an analytics section with chart visualizations (bar chart, line chart, pie chart) using inline SVG. Show sample metrics like visitors, revenue, conversion rate.",
    color: "text-cyan-400",
  },
  {
    id: "contact-form",
    name: "Contact Form",
    description: "Validated contact form",
    icon: <PixelMail size={20} />,
    prompt:
      "Add a contact form with name, email, subject, message fields. Include validation, success state, and email format checking.",
    color: "text-red-400",
  },
  {
    id: "dark-mode",
    name: "Dark Mode",
    description: "Theme toggle",
    icon: <PixelMoon size={20} />,
    prompt:
      "Add a dark/light mode toggle to the app. Use CSS custom properties for theming, smooth transitions, and persist preference in localStorage.",
    color: "text-indigo-400",
  },
  {
    id: "image-gallery",
    name: "Gallery",
    description: "Image grid & lightbox",
    icon: <PixelImage size={20} />,
    prompt:
      "Add a responsive image gallery with grid layout, lightbox modal on click, previous/next navigation, and placeholder images from picsum.photos.",
    color: "text-pink-400",
  },
];

interface IntegrationsPanelProps {
  onSelectIntegration: (prompt: string) => void;
  onClose: () => void;
}

export default function IntegrationsPanel({
  onSelectIntegration,
  onClose,
}: IntegrationsPanelProps) {
  const [search, setSearch] = useState("");

  const filtered = integrations.filter(
    (i) =>
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex flex-col h-full bg-card border-r border-border"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-border">
        <div className="flex items-center gap-2">
          <span className="font-pixel text-sm font-bold text-accent">⚡ POWER-UPS</span>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-[0.25rem] hover:bg-secondary transition-colors"
        >
          <X className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>

      {/* Search */}
      <div className="px-3 py-2 border-b border-border">
        <div className="flex items-center gap-2 bg-secondary rounded-lg px-2.5 py-1.5">
          <Search className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search power-ups..."
            className="bg-transparent text-sm flex-1 focus:outline-hidden placeholder:text-muted-foreground"
          />
        </div>
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-y-auto p-3">
        <div className="grid grid-cols-2 gap-2">
          {filtered.map((integration) => (
            <motion.button
              key={integration.id}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                onSelectIntegration(integration.prompt);
                onClose();
              }}
              className="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-border bg-secondary/50 hover:bg-accent/10 hover:border-accent/30 transition-all text-center group"
            >
              <span className={`${integration.color} group-hover:scale-110 transition-transform`}>
                {integration.icon}
              </span>
              <span className="text-xs font-semibold text-foreground leading-tight">
                {integration.name}
              </span>
              <span className="text-[10px] text-muted-foreground leading-tight">
                {integration.description}
              </span>
            </motion.button>
          ))}
        </div>
        {filtered.length === 0 && (
          <p className="text-center text-xs text-muted-foreground mt-8">
            No power-ups found
          </p>
        )}
      </div>
    </motion.div>
  );
}
