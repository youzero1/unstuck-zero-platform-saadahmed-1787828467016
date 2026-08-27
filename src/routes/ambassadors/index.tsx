import { createFileRoute } from "@tanstack/react-router";
import Ambassadors from "@/pages/Ambassadors";

const title = "SUMMON Ambassadors | Lead your builder community";
const description =
  "Join the SUMMON Ambassador Program. Host meetups, teach builders, get build credits, event budget, early access, and a direct line to our team.";

export const Route = createFileRoute("/ambassadors/")({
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
  component: Ambassadors,
});
