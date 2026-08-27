import { createFileRoute } from "@tanstack/react-router";
import EventPublic from "@/pages/EventPublic";

const title = "SUMMON community event";
const description =
  "Register for a SUMMON community event: build nights, workshops, and hackathons hosted by our ambassadors.";

export const Route = createFileRoute("/e/$slug")({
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
  component: EventPublic,
});
