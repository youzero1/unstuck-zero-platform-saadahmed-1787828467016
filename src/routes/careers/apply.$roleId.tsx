import { createFileRoute } from "@tanstack/react-router";
import CareerApply from "@/pages/CareerApply";

export const Route = createFileRoute("/careers/apply/$roleId")({
  head: () => ({
    meta: [
      { title: "Apply to SUMMON | Video-first application" },
      {
        name: "description",
        content:
          "Apply to an open role at SUMMON. Record short video answers in your browser, add your LinkedIn, GitHub and resume, and hear back from a human within five working days.",
      },
      { property: "og:title", content: "Apply to SUMMON | Video-first application" },
      {
        property: "og:description",
        content:
          "No cover letter. Record a few video answers, drop your links and resume, and get a real reply in five working days.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CareerApply,
});
