import { useState } from "react";
import { Link, useLocation } from "@/lib/router-compat";
import { LayoutDashboard, Code2, Users, FolderKanban, MoreHorizontal, CreditCard, UserCircle, Shield, LogOut, LayoutGrid, GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import BottomSheet from "./BottomSheet";
import { useTheme, type Theme } from "@/contexts/ThemeContext";
import { Sun, Moon, Monitor, Terminal, Leaf } from "lucide-react";
import { PixelLightning } from "@/components/PixelIcons";
import { useCreditBalance } from "@/hooks/useBilling";

const mainTabs = [
  { icon: LayoutDashboard, label: "Home", path: "/dashboard" },
  { icon: Code2, label: "Build", path: "/builder" },
  { icon: LayoutGrid, label: "Templates", path: "/templates" },
  { icon: Users, label: "Devs", path: "/marketplace" },
  { icon: FolderKanban, label: "Projects", path: "/workspace" },
];

const moreItems = [
  { icon: GraduationCap, label: "Academy", path: "/academy" },
  { icon: CreditCard, label: "Billing", path: "/billing" },
  { icon: UserCircle, label: "Dev Portal", path: "/dev-portal" },
  { icon: Users, label: "My Devs", path: "/my-devs" },
];

export default function MobileNav() {
  const [moreOpen, setMoreOpen] = useState(false);
  const location = useLocation();
  const { profile, signOut } = useAuth();
  const { theme, setTheme } = useTheme();
  const credits = useCreditBalance();

  const themeOptions: { value: Theme; label: string; icon: React.ReactNode }[] = [
    { value: "light", label: "Light", icon: <Sun className="w-4 h-4" /> },
    { value: "dark", label: "Dark", icon: <Moon className="w-4 h-4" /> },
    { value: "retro", label: "Retro", icon: <Monitor className="w-4 h-4" /> },
    { value: "terminal", label: "Terminal", icon: <Terminal className="w-4 h-4" /> },
    { value: "calm", label: "Calm", icon: <Leaf className="w-4 h-4" /> },
  ];

  const allMoreItems = profile?.['role'] === "admin"
    ? [...moreItems, { icon: Shield, label: "Admin", path: "/admin" }]
    : moreItems;

  const isMoreActive = allMoreItems.some(item => location.pathname === item.path);

  return (
    <>
      <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-card border-t border-border safe-area-bottom">
        <div className="flex items-center justify-around h-16">
          {mainTabs.map((tab) => {
            const active = location.pathname === tab.path;
            return (
              <Link
                key={tab.path}
                to={tab.path}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 w-full h-full min-w-[44px] min-h-[44px] transition-colors",
                  active ? "text-accent" : "text-muted-foreground"
                )}
              >
                <tab.icon className="w-5 h-5" />
                <span className="text-[10px] font-medium">{tab.label}</span>
              </Link>
            );
          })}
          <button
            onClick={() => setMoreOpen(true)}
            className={cn(
              "flex flex-col items-center justify-center gap-0.5 w-full h-full min-w-[44px] min-h-[44px] transition-colors",
              isMoreActive ? "text-accent" : "text-muted-foreground"
            )}
          >
            <MoreHorizontal className="w-5 h-5" />
            <span className="text-[10px] font-medium">More</span>
          </button>
        </div>
      </nav>

      <BottomSheet open={moreOpen} onClose={() => setMoreOpen(false)} title="More">
        <div className="space-y-1">
          <Link
            to="/billing"
            onClick={() => setMoreOpen(false)}
            className="flex items-center gap-2 px-4 py-2 mb-1"
          >
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent/10 text-sm">
              <PixelLightning size={12} />
              <span className="font-pixel text-xs text-accent">{credits.toLocaleString()} credits</span>
            </span>
          </Link>
          {allMoreItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMoreOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors min-h-[44px]",
                  active ? "bg-accent/10 text-accent" : "text-foreground hover:bg-secondary"
                )}
              >
                <item.icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
          <div className="border-t border-border my-2 pt-2">
            <div className="px-4 py-3">
              <span className="text-sm font-medium text-foreground block mb-2">Theme</span>
              <div className="flex gap-2">
                {themeOptions.map((t) => (
                  <button
                    key={t.value}
                    onClick={() => setTheme(t.value)}
                    className={cn(
                      "flex flex-col items-center gap-1 px-3 py-2 rounded-lg text-[10px] font-medium transition-colors min-w-[52px]",
                      theme === t.value
                        ? "bg-accent/15 text-accent ring-1 ring-accent/30"
                        : "text-muted-foreground hover:bg-secondary"
                    )}
                  >
                    {t.icon}
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <button
              onClick={async () => {
                setMoreOpen(false);
                await signOut();
                window.location.href = "/login";
              }}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary min-h-[44px] w-full"
            >
              <LogOut className="w-5 h-5" />
              <span>Log out</span>
            </button>
          </div>
        </div>
      </BottomSheet>
    </>
  );
}
