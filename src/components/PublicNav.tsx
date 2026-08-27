import { useEffect, useState } from "react";
import { Link } from "@/lib/router-compat";
import { Menu, X, LogOut, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import ThemeSwitcher from "@/components/ThemeSwitcher";
import { useAuth } from "@/contexts/AuthContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const LINKS = [
  { to: "/vision", label: "Vision" },
  { to: "/trust", label: "Trust" },
  { to: "/faq", label: "FAQ" },
  { to: "/partners", label: "Partners" },
  { to: "/events", label: "Events" },
  { to: "/ambassadors", label: "Ambassadors" },
  { to: "/careers", label: "Careers" },
  { to: "/dev-apply", label: "For Devs" },
];

export default function PublicNav() {
  const [open, setOpen] = useState(false);
  const { user, profile, signOut } = useAuth();

  const displayName =
    (profile?.["full_name"] as string | undefined) ||
    (user?.user_metadata?.["full_name"] as string | undefined) ||
    user?.email ||
    "";
  const avatarUrl =
    (profile?.["avatar_url"] as string | undefined) ||
    (user?.user_metadata?.["avatar_url"] as string | undefined) ||
    "";
  const initials = (displayName || "U").trim().slice(0, 2).toUpperCase();


  useEffect(() => {
    if (typeof document === "undefined") return;
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <nav className="fixed left-0 right-0 top-0 z-50 bg-transparent">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-4 md:px-6">
        <Link to="/" className="font-logo text-xl font-bold tracking-tight text-foreground">
          SUMMON
        </Link>

        <div className="hidden items-center gap-8 text-sm font-medium text-muted-foreground md:flex">
          {LINKS.map((l) => (
            <Link key={l.to} to={l.to} className="transition-colors hover:text-foreground">
              {l.label}
            </Link>
          ))}
          <Link to="/waitlist" className="font-medium text-accent transition-colors hover:text-accent/80">
            Join Waitlist
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <ThemeSwitcher compact />
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label="Account menu"
                  className="flex items-center gap-2 rounded-full border border-border/60 py-1 pl-1 pr-3 text-sm text-foreground transition-colors hover:border-accent"
                >
                  <Avatar className="h-7 w-7">
                    {avatarUrl ? <AvatarImage src={avatarUrl} alt={displayName} /> : null}
                    <AvatarFallback className="bg-accent text-xs text-accent-foreground">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden max-w-[140px] truncate sm:inline">{displayName}</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="truncate text-xs font-normal text-muted-foreground">
                  {user.email}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/dashboard" className="flex items-center gap-2">
                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => void signOut()} className="flex items-center gap-2">
                  <LogOut className="h-4 w-4" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button variant="ghost" size="sm" className="hidden text-sm sm:inline-flex" asChild>
                <Link to="/login">Log in</Link>
              </Button>
              <Button
                size="sm"
                className="hidden rounded-full bg-accent px-5 text-sm font-medium text-accent-foreground hover:bg-accent/90 sm:inline-flex"
                asChild
              >
                <Link to="/waitlist">Join Waitlist</Link>
              </Button>
            </>
          )}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="flex h-10 w-10 items-center justify-center bg-transparent text-foreground md:hidden border-0 shadow-none focus:outline-none focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="fixed inset-x-0 top-16 bottom-0 z-50 overflow-y-auto border-t border-border bg-background md:hidden">
          <div className="flex items-center justify-between px-4 py-3">
            <span className="font-pixel text-xs uppercase tracking-[0.14em] text-accent">Menu</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="flex h-9 w-9 items-center justify-center"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex flex-col px-4 pb-10">
            {LINKS.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className="border-b border-border/60 py-4 font-pixel text-lg text-foreground"
              >
                {l.label}
              </Link>
            ))}
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setOpen(false)}
                  className="border-b border-border/60 py-4 font-pixel text-lg text-foreground"
                >
                  Dashboard
                </Link>
                <p className="py-4 text-sm text-muted-foreground">Signed in as {user.email}</p>
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full rounded-full text-base font-semibold"
                  onClick={() => {
                    setOpen(false);
                    void signOut();
                  }}
                >
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="border-b border-border/60 py-4 font-pixel text-lg text-foreground"
                >
                  Log in
                </Link>
                <Button
                  size="lg"
                  className="mt-6 w-full rounded-full bg-accent text-base font-semibold text-accent-foreground hover:bg-accent/90"
                  asChild
                >
                  <Link to="/waitlist" onClick={() => setOpen(false)}>
                    Join Waitlist
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      ) : null}
    </nav>
  );
}
