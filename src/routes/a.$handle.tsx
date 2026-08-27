import { createFileRoute } from "@tanstack/react-router";
import AmbassadorPublic from "@/pages/AmbassadorPublic";

const title = "SUMMON Ambassador";
const description =
  "Follow this SUMMON ambassador, see their upcoming events, and join their community list.";

export const Route = createFileRoute("/a/$handle")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AmbassadorPublic,
});
