import { createFileRoute } from "@tanstack/react-router";
import AmbassadorWall from "@/pages/AmbassadorWall";

const title = "The SUMMON Ambassador Wall";
const description =
  "Meet the people running SUMMON build nights, campus workshops, and community events around the world.";

export const Route = createFileRoute("/ambassadors/wall")({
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
  component: AmbassadorWall,
});
