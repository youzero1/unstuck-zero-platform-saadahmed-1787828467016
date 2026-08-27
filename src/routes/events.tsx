import { createFileRoute } from "@tanstack/react-router";
import EventsDirectory from "@/pages/EventsDirectory";

const title = "SUMMON Events: build nights near you";
const description =
  "Find free SUMMON build nights, workshops, and hackathons hosted near you, or apply to host one in your own city or school.";

export const Route = createFileRoute("/events")({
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
  component: EventsDirectory,
});
