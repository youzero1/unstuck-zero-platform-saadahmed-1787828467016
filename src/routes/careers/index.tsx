import { createFileRoute } from "@tanstack/react-router";
import Careers from "@/pages/Careers";

export const Route = createFileRoute("/careers/")({
  head: () => ({
    meta: [
      { title: "Careers at SUMMON | Core Team & Global Dev Bench Jobs" },
      {
        name: "description",
        content:
          "Open roles at SUMMON: engineering, design, QA and verification, customer support, and thousands of worldwide seats on the Summon developer bench. Remote and Arlington VA.",
      },
      { property: "og:title", content: "Careers at SUMMON | Come get summoned" },
      {
        property: "og:description",
        content:
          "Join the core team in Arlington VA or remote, or take a seat on the global Summon dev bench. QA, verification and support roles open worldwide.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Careers,
});
