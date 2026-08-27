import { createFileRoute } from "@tanstack/react-router";
import BuilderApply from "@/pages/BuilderApply";

export const Route = createFileRoute("/builder-apply")({
  component: BuilderApply,
  head: () => ({
    meta: [
      { title: "Builder Early Access | SUMMON" },
      {
        name: "description",
        content:
          "Request early access to SUMMON. AI builds the first pass, a vetted human developer fixes the hard parts, and you ship it.",
      },
      { property: "og:title", content: "Builder Early Access | SUMMON" },
      {
        property: "og:description",
        content:
          "Apply for builder early access to SUMMON, where AI builds and vetted human developers finish the job.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});
