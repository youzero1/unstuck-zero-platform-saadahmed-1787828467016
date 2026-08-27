import { useEffect } from "react";
import { useLocation } from "@/lib/router-compat";

/**
 * Resets scroll position on every route change.
 * Handles both the window (public pages) and the dashboard scroll container.
 */
export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    const reset = () => {
      const outlet = document.getElementById("dashboard-outlet");
      if (outlet) outlet.scrollTop = 0;
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };

    reset();
    const raf = requestAnimationFrame(reset);
    return () => cancelAnimationFrame(raf);
  }, [pathname]);

  return null;
}
