import { createFileRoute } from "@tanstack/react-router";
import AmbassadorApply from "@/pages/AmbassadorApply";

const title = "Apply to be a SUMMON Ambassador";
const description =
  "Tell us how you build, teach, and gather people. Ambassadors get build credits, event budget, early access, and a direct line to the SUMMON team.";

export const Route = createFileRoute("/ambassadors/apply")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AmbassadorApply,
});
