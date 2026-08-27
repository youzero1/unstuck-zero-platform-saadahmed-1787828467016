import { PendingBanner } from "@/components/access/PendingBanner";
import { RedeemPendingCode } from "@/components/access/RedeemPendingCode";
import { LockedOverlay } from "@/components/access/LockedOverlay";
import { useState, useEffect, lazy, Suspense } from "react";
import { Link, useLocation, Outlet } from "@/lib/router-compat";

// Lazy chunks can 404 when a new build ships while a tab holds a stale index.html.
// Retry once, then hard-reload so the user never lands on a blank screen.
const Builder = lazy(() =>
  import("@/pages/Builder").catch(async (err) => {
    console.error("Builder chunk failed to load, retrying", err);
    try {
      return await import("@/pages/Builder");
    } catch (err2) {
      console.error("Builder chunk failed again, reloading", err2);
      const key = "summon_chunk_reload";
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, "1");
        window.location.reload();
      }
      throw err2;
    }
  })
);
import { trackEvent } from "@/lib/analytics";
import { LayoutDashboard, Code2, Users, UserCircle, FolderKanban, CreditCard, Menu, X, LogOut, Shield, Zap, Heart, LayoutGrid, Settings, Building2, Megaphone, GraduationCap, Lock } from "lucide-react";
import { useAccess } from "@/hooks/useAccess";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import ThemeSwitcher from "@/components/ThemeSwitcher";
import MobileNav from "@/components/MobileNav";
import { PixelLightning } from "@/components/PixelIcons";
import { useCreditBalance } from "@/hooks/useBilling";
import NotificationBell from "@/components/NotificationBell";
import NotificationToast from "@/components/NotificationToast";
// feedback moved to Settings page

const navItems = [
  { icon: LayoutDashboard, label: "Your Workshop", path: "/dashboard" },
  { icon: Code2, label: "Build", path: "/builder" },
  { icon: GraduationCap, label: "Academy", path: "/academy" },
  { icon: LayoutGrid, label: "Templates", path: "/templates" },
  { icon: Users, label: "Developers", path: "/marketplace" },
  { icon: Heart, label: "My Devs", path: "/my-devs" },
  { icon: UserCircle, label: "Dev Portal", path: "/dev-portal" },
  { icon: Zap, label: "Challenges", path: "/challenges" },
  { icon: FolderKanban, label: "Projects", path: "/workspace" },
  { icon: CreditCard, label: "Billing", path: "/billing" },
];

function CreditBalanceBar() {
  const credits = useCreditBalance();
  return (
    <div className="hidden md:flex items-center justify-end gap-3 px-6 py-2 border-b border-border bg-card/50">
      <NotificationBell />
      <Link to="/billing" className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent/10 hover:bg-accent/20 transition-colors text-sm">
        <PixelLightning size={12} white />
        <span className="font-pixel text-xs text-accent">{credits.toLocaleString()} credits</span>
      </Link>
    </div>
  );
}

function LogoutButton({ collapsed }: { collapsed?: boolean }) {
  const { signOut } = useAuth();
  const handleLogout = async () => {
    await signOut();
    window.location.href = "/login";
  };
  return (
    <button onClick={handleLogout} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors w-full">
      <LogOut className="w-4 h-4 shrink-0" />
      {!collapsed && <span>Log out</span>}
    </button>
  );
}

export default function DashboardLayout() {
  // Sidebar collapsed by default so the builder/preview area gets full focus
  const [collapsed, setCollapsed] = useState(true);
  const location = useLocation();
  const { profile } = useAuth();
  const { approved } = useAccess();

  // While someone waits for early access, the Academy and the Ambassador
  // program (plus their own status and settings) stay open, since both are
  // things they can do before approval. Everything else is visibly locked.
  const isOpenWhileWaiting = (path: string) =>
    path.startsWith("/academy") ||
    path.startsWith("/ambassador") ||
    path === "/dashboard" ||
    path === "/settings";
  const pathLocked = !approved && !isOpenWhileWaiting(location.pathname);


  useEffect(() => {
    trackEvent('page_viewed', { page: location.pathname });
  }, [location.pathname]);

  const allNavItems = profile?.['role'] === 'admin'
    ? [
        ...navItems,
        { icon: Building2, label: "Partners", path: "/partner" },
        { icon: Megaphone, label: "Ambassadors", path: "/ambassador" },
        { icon: Shield, label: "Admin", path: "/admin" },
        { icon: Megaphone, label: "Ambassador Admin", path: "/admin-ambassadors" },
      ]
    : [
        ...navItems,
        { icon: Building2, label: "Partners", path: "/partner" },
        { icon: Megaphone, label: "Ambassadors", path: "/ambassador" },
      ];


  return (
    <div className="flex w-full h-[100dvh] bg-background overflow-hidden">
      {/* Desktop sidebar - hidden on mobile */}
      <aside className={cn(
        "hidden md:flex fixed left-0 top-0 h-full border-r border-border bg-card flex-col z-40 transition-all duration-300",
        collapsed ? "w-16" : "w-[260px]"
      )}>
        <div className="flex items-center justify-between h-[72px] px-5 border-b border-border">
          {!collapsed && <Link to="/" className="font-logo text-lg font-bold text-foreground">SUMMON</Link>}
          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? <Menu className="w-4 h-4" /> : <X className="w-4 h-4" />}
          </Button>
        </div>
        <nav className="flex-1 py-4 px-3 space-y-0.5">
          {allNavItems.map((item) => {
            const active = location.pathname === item.path;
            if (!approved && !isOpenWhileWaiting(item.path)) {
              return (
                <div
                  key={item.path}
                  title="Unlocks when your early access is approved"
                  className="flex cursor-not-allowed items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted-foreground/50"
                >
                  <item.icon className="w-4 h-4 shrink-0" />
                  {!collapsed && <span className="flex-1">{item.label}</span>}
                  {!collapsed && <Lock className="w-3.5 h-3.5" />}
                </div>
              );
            }
            return (
              <Link key={item.path} to={item.path}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors",
                  active
                    ? "bg-accent/10 text-accent font-semibold border-l-2 border-accent"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                )}>
                <item.icon className={cn("w-4 h-4 shrink-0", active && "text-accent")} />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-border space-y-1">
          <Link to="/settings"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors">
            <Settings className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Settings</span>}
          </Link>
          <ThemeSwitcher compact={collapsed} />
          <LogoutButton collapsed={collapsed} />
        </div>
      </aside>

      <main className={cn(
        "flex-1 flex flex-col min-h-0 min-w-0 transition-all duration-300",
        collapsed ? "md:ml-16" : "md:ml-[260px]",
      )}>
        <PendingBanner />
        <CreditBalanceBar />
        {/* Builder needs fixed viewport for its panels */}
        <div className={location.pathname === '/builder' && !pathLocked ? 'flex-1 flex flex-col min-h-0 overflow-hidden pb-16 md:pb-0' : 'hidden'}>
          <Suspense fallback={
            <div className="flex-1 flex items-center justify-center bg-background">
              <div className="font-pixel text-base text-muted-foreground animate-pulse">Loading builder…</div>
            </div>
          }>
            <Builder />
          </Suspense>
        </div>
        {/* All other pages scroll naturally inside this container */}
        {pathLocked && (
          <div className="flex-1 min-h-0 overflow-y-auto px-4 py-16">
            <div className="mx-auto max-w-md rounded-xl border border-border bg-card p-8 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-background">
                <Lock className="h-5 w-5 text-muted-foreground" />
              </span>
              <h2 className="mt-4 font-pixel text-lg text-foreground">Locked for now</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                This part opens when your early access is approved. Until then the Academy is fully
                open, so you can learn how to build and how summoning a human works.
              </p>
              <Link
                to="/academy"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground"
              >
                <GraduationCap className="h-4 w-4" />
                Go to the Academy
              </Link>
            </div>
          </div>
        )}
        {!pathLocked && location.pathname !== '/builder' && (
          <div
            className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain [-webkit-overflow-scrolling:touch] [touch-action:pan-y] pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0"
            id="dashboard-outlet"
          >
            <Outlet />
          </div>
        )}
      </main>

      {/* Mobile bottom nav */}
      <MobileNav />
      <NotificationToast />
      <RedeemPendingCode />
      <LockedOverlay />
    </div>
  );
}
