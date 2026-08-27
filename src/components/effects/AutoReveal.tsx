import { useEffect } from "react";
import { useLocation } from "@/lib/router-compat";

/**
 * Framer/Webflow-style entrance motion.
 * Elements float + fade in as they enter the viewport, staggered by position.
 * Applies only to public marketing routes (never the app shell / builder).
 */

const APP_PREFIXES = [
  "/dashboard",
  "/builder",
  "/templates",
  "/assets",
  "/marketplace",
  "/dev-portal",
  "/workspace",
  "/billing",
  "/settings",
  "/admin",
  "/challenges",
  "/my-devs",
  "/session",
  "/retainer",
];

export default function AutoReveal() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (APP_PREFIXES.some((p) => pathname.startsWith(p))) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let observer: IntersectionObserver | null = null;
    let mo: MutationObserver | null = null;
    let raf = 0;

    const seen = new WeakSet<Element>();

    const collect = () => {
      const nodes = new Set<Element>();
      document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((n) => nodes.add(n));
      document.querySelectorAll<HTMLElement>("section, footer").forEach((section) => {
        // descend through single-child wrappers to the real content row
        let host: HTMLElement = section;
        let guard = 0;
        while (host.children.length === 1 && host.firstElementChild instanceof HTMLElement && guard++ < 3) {
          host = host.firstElementChild;
        }
        const kids = Array.from(host.children).filter(
          (c): c is HTMLElement => c instanceof HTMLElement && !c.hasAttribute("data-no-reveal"),
        );
        if (kids.length > 1 && kids.length <= 12) kids.forEach((k) => nodes.add(k));
        else nodes.add(host);
      });
      return Array.from(nodes).filter(
        (n) => !seen.has(n) && !n.closest("[data-no-reveal]") && !(n instanceof HTMLElement && n.querySelector(".reveal-init")),
      );
    };

    const reveal = (el: Element) => {
      el.classList.add("reveal-in");
      observer?.unobserve(el);
    };

    const attach = () => {
      const items = collect();
      items.forEach((el, i) => {
        seen.add(el);
        el.classList.add("reveal-init");
        (el as HTMLElement).style.setProperty("--reveal-delay", `${Math.min(i, 6) * 70}ms`);
        // already in view on load: play immediately instead of waiting for scroll
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          requestAnimationFrame(() => reveal(el));
        } else {
          observer?.observe(el);
        }
        // fail-safe: only force-show if it is actually on screen and still hidden
        window.setTimeout(() => {
          const r = el.getBoundingClientRect();
          if (r.top < window.innerHeight && r.bottom > 0) reveal(el);
        }, 1200);
      });
    };

    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) reveal(entry.target);
        });
      },
      { rootMargin: "0px 0px -5% 0px", threshold: 0 },
    );

    raf = requestAnimationFrame(() => {
      attach();
      mo = new MutationObserver(() => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(attach);
      });
      mo.observe(document.body, { childList: true, subtree: true });
    });

    return () => {
      cancelAnimationFrame(raf);
      mo?.disconnect();
      observer?.disconnect();
      document.querySelectorAll(".reveal-init").forEach((el) => {
        el.classList.remove("reveal-init", "reveal-in");
      });
    };
  }, [pathname]);

  return null;
}
