/// <reference types="vite/client" />
import { useEffect } from "react";
import type { QueryClient } from "@tanstack/react-query";
import { QueryClientProvider } from "@tanstack/react-query";
import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRouteWithContext,
  useRouter,
} from "@tanstack/react-router";
import type { ReactNode } from "react";
import * as Sentry from "@sentry/react";

import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { ReaderProvider } from "@/contexts/ReaderContext";
import ScanlineOverlay from "@/components/effects/ScanlineOverlay";
import AutoReveal from "@/components/effects/AutoReveal";
import ScrollToTop from "@/components/ScrollToTop";
import PostAuthRedirect from "@/components/auth/PostAuthRedirect";
import RootErrorBoundary from "@/components/RootErrorBoundary";
import NotFound from "@/pages/NotFound";
import { reportLovableError } from "@/lib/lovable-error-reporting";

import appCss from "../styles.css?url";

// ported from main.tsx
const SENTRY_DSN = import.meta.env.VITE_SENTRY_DSN || "";
if (SENTRY_DSN && typeof window !== "undefined") {
  Sentry.init({
    dsn: SENTRY_DSN,
    environment: "production",
    tracesSampleRate: 0.1,
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,
  });
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "UTF-8" },
      {
        name: "viewport",
        content:
          "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover",
      },
      {
        title:
          "SUMMON: Summon a Dev. Ship in Minutes. | AI Code Builder & Developer Marketplace",
      },
      {
        name: "description",
        content:
          "SUMMON is an AI coding platform where you can build apps with AI, hire a developer in 60 seconds, and ship faster than ever. Vibe coding meets real human expertise.",
      },
      { name: "author", content: "SUMMON by Unstuck Labs" },
      { name: "robots", content: "index, follow" },
      { name: "theme-color", content: "#F97316" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { name: "apple-mobile-web-app-title", content: "SUMMON" },
      { name: "msapplication-TileColor", content: "#F97316" },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://summonadev.com/" },
      { property: "og:title", content: "SUMMON: Summon a Dev. Ship in Minutes." },
      {
        property: "og:description",
        content:
          "Build apps with AI. Get unstuck with real human developers. Ship faster than ever.",
      },
      { property: "og:site_name", content: "SUMMON" },
      { property: "og:image", content: "https://summonadev.com/og-image.png" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@summonadev" },
      { name: "twitter:title", content: "SUMMON: Summon a Dev. Ship in Minutes." },
      {
        name: "twitter:description",
        content:
          "Build apps with AI. Get unstuck with real human developers. Ship faster than ever.",
      },
      { name: "twitter:image", content: "https://summonadev.com/og-image.png" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "canonical", href: "https://summonadev.com/" },
      { rel: "manifest", href: "/manifest.json" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600;700&family=DM+Serif+Display&family=Inter:wght@400;500;600;700&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600&display=swap",
      },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: "SUMMON",
          url: "https://summonadev.com",
          applicationCategory: "DeveloperApplication",
          operatingSystem: "Web",
          description:
            "AI coding platform to build apps with AI and summon real human developers in under 60 seconds. Vibe coding meets expert help.",
          offers: [
            { "@type": "Offer", name: "Free", price: "0", priceCurrency: "USD" },
            {
              "@type": "Offer",
              name: "Pro",
              price: "29",
              priceCurrency: "USD",
              billingIncrement: "month",
            },
          ],
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "Unstuck Labs",
          url: "https://unstucklabs.com",
          logo: "https://summonadev.com/og-image.png",
          sameAs: [
            "https://www.linkedin.com/company/summon-dev/",
            "https://x.com/summonadev",
          ],
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "SUMMON",
          url: "https://summonadev.com",
          potentialAction: {
            "@type": "SearchAction",
            target: "https://summonadev.com/marketplace?q={search_term_string}",
            "query-input": "required name=search_term_string",
          },
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [
            {
              "@type": "Question",
              name: "What is Summon?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Summon is an AI coding platform that lets you build full-stack apps with AI and summon real, vetted developers when you get stuck. Go from idea to deployed app in minutes.",
              },
            },
            {
              "@type": "Question",
              name: "How do I summon a developer?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Click the 'Summon a Dev' button in the builder or use the SUMMON Chrome extension on any coding platform. A vetted developer joins your session in under 60 seconds.",
              },
            },
            {
              "@type": "Question",
              name: "Can I build apps with AI on Summon?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Yes! Summon's AI builder generates real React + TypeScript + Tailwind projects from plain English descriptions. It provisions databases, deploys to summon.dev, and creates production-ready code.",
              },
            },
            {
              "@type": "Question",
              name: "How fast can I get help from a real developer?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Under 60 seconds. When you summon a developer, a vetted expert joins your session almost instantly, sees your code, and helps fix the problem live.",
              },
            },
            {
              "@type": "Question",
              name: "How much does Summon cost?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "SUMMON offers a free plan with 10 builds per day and deployment to summon.dev. The Pro plan is $29/month with unlimited builds, custom domains, and GitHub push. Developer sessions start at $3 for bug fixes.",
              },
            },
          ],
        }),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFound,
  errorComponent: RootErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <RootErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <ReaderProvider>
            <AuthProvider>
              <TooltipProvider>
                <Toaster />
                <Sonner />
                <ScanlineOverlay />
                <AutoReveal />
                <ScrollToTop />
                <PostAuthRedirect />
                <Outlet />
              </TooltipProvider>
            </AuthProvider>
          </ReaderProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </RootErrorBoundary>
  );
}

function RootErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  console.error(error);

  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground px-6">
      <div className="max-w-md w-full text-center space-y-4">
        <h1 className="font-pixel text-2xl">This page didn't load</h1>
        <p className="text-sm text-muted-foreground">
          Something went wrong on our end. You can try again or head back home.
        </p>
        <div className="flex items-center justify-center gap-3">
          <button
            className="rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground"
            onClick={() => {
              router.invalidate();
              reset();
            }}
          >
            Try again
          </button>
          <a
            className="rounded-full border border-border bg-card px-6 py-2.5 text-sm font-medium text-foreground"
            href="/"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}
