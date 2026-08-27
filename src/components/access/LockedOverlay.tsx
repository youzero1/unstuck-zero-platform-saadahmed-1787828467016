import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Lock, RefreshCw, Compass, Hammer, Users, CreditCard, Check } from "lucide-react";
import { supabase } from "@/lib/supabaseClient";
import { useAuth } from "@/contexts/AuthContext";
import { useAccess } from "@/hooks/useAccess";
import { Button } from "@/components/ui/button";

const DISMISS_KEY = "summon_locked_overlay_dismissed";

/** Light, rotating lines so the wait feels alive instead of dead air. */
const WAITING_LINES = [
  "Warming up the summoning circle",
  "Polishing your workshop bench",
  "Teaching the pixels to behave",
  "Lining up a vetted human for you",
  "Sharpening the build tools",
];

const LOCKED_ITEMS = [
  { icon: Hammer, label: "Building with AI" },
  { icon: Users, label: "Summoning a human developer" },
  { icon: CreditCard, label: "Credits and publishing" },
];

/**
 * Full screen welcome gate for people who have an account but are still
 * waiting on early access approval. Playful, but it is honest about what is
 * locked and lets them look around.
 */
export function LockedOverlay() {
  const { user, profile, refreshProfile } = useAuth();
  const { approved, denied, pending, requestedAt, loading } = useAccess();
  const [dismissed, setDismissed] = useState(true);
  const [lineIndex, setLineIndex] = useState(0);
  const [checking, setChecking] = useState(false);

  // Read the session flag after mount so server rendering stays stable.
  useEffect(() => {
    setDismissed(sessionStorage.getItem(DISMISS_KEY) === "1");
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => setLineIndex((i) => (i + 1) % WAITING_LINES.length), 5000);
    return () => window.clearInterval(id);
  }, []);

  const { data: position } = useQuery({
    queryKey: ["early-access-position", user?.id, requestedAt],
    enabled: !!user && pending,
    queryFn: async () => {
      const since = requestedAt ?? new Date().toISOString();
      const { count } = await supabase
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("access_status", "pending")
        .lte("access_requested_at", since);
      return (count ?? 0) || 1;
    },
  });

  const firstName = useMemo(() => {
    const full =
      (profile?.["full_name"] as string | undefined) ||
      (user?.user_metadata?.["full_name"] as string | undefined) ||
      "";
    return full.trim().split(" ")[0] || "";
  }, [profile, user]);

  if (loading || approved || !user) return null;

  const open = !dismissed;

  const handleDismiss = () => {
    sessionStorage.setItem(DISMISS_KEY, "1");
    setDismissed(true);
  };

  const handleCheck = async () => {
    setChecking(true);
    await refreshProfile();
    setTimeout(() => setChecking(false), 600);
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setDismissed(false)}
        className="fixed bottom-20 right-4 z-40 flex items-center gap-2 rounded-full border border-accent/40 bg-card/95 px-4 py-2 text-xs shadow-lg backdrop-blur transition-colors hover:border-accent md:bottom-6"
      >
        <Lock className="h-3.5 w-3.5 text-accent" />
        <span className="font-pixel text-foreground">
          {denied ? "Access closed" : "Early access pending"}
        </span>
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-background/95 p-4">
      <div className="editorial-card relative w-full max-w-lg p-7 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border border-accent/40 bg-accent/10">
          {denied ? (
            <Lock className="h-7 w-7 text-muted-foreground" />
          ) : (
            <img
              src="/logos/summon-icon-v2.svg"
              alt="Summon"
              className="h-full w-full object-cover [image-rendering:pixelated]"
            />
          )}
        </div>


        <h2 className="mt-5 font-pixel text-xl leading-tight text-foreground">
          {denied
            ? "Not this round"
            : firstName
              ? `You're in the queue, ${firstName}`
              : "You're in the queue"}
        </h2>

        {denied ? (
          <p className="mt-3 text-sm text-muted-foreground">
            We could not approve this account for the current round. Reply to our email and we will
            take another look.
          </p>
        ) : (
          <>
            <p className="mt-3 text-sm text-muted-foreground">
              Your account is live. The doors open once a human on our side reviews it and waves you
              through. We will email you the moment that happens.
            </p>

            <div className="mt-5 rounded-xl border border-border bg-secondary/40 p-4">
              <p className="font-pixel text-3xl text-accent">
                {position ? `#${position}` : "—"}
              </p>
              <p className="mt-1 text-xs uppercase tracking-[0.14em] text-muted-foreground">
                Your spot in line
              </p>
              <p className="mt-3 flex min-h-[1.25rem] items-center justify-center gap-2 text-xs text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                {WAITING_LINES[lineIndex]}
              </p>
            </div>


            <ul className="mt-5 space-y-2 text-left text-sm">
              {LOCKED_ITEMS.map((item) => (
                <li key={item.label} className="flex items-center gap-3 text-muted-foreground">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-background">
                    <item.icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="flex-1">{item.label}</span>
                  <Lock className="h-3.5 w-3.5 text-muted-foreground/70" />
                </li>
              ))}
              <li className="flex items-center gap-3 text-foreground">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-accent/40 bg-accent/10">
                  <Compass className="h-3.5 w-3.5 text-accent" />
                </span>
                <span className="flex-1">Looking around, Academy, and your profile</span>
                <Check className="h-3.5 w-3.5 text-accent" />
              </li>
            </ul>
          </>
        )}

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button
            className="rounded-full bg-accent text-accent-foreground hover:bg-accent/90"
            onClick={handleDismiss}
          >
            Look around while I wait
          </Button>
          {!denied && (
            <Button variant="outline" className="rounded-full" onClick={handleCheck} disabled={checking}>
              <RefreshCw className={checking ? "mr-2 h-4 w-4 animate-spin" : "mr-2 h-4 w-4"} />
              Check my status
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export default LockedOverlay;
