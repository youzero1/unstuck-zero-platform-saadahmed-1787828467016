import { createFileRoute } from "@tanstack/react-router";
import AmbassadorDeck from "@/pages/ambassador/AmbassadorDeck";

export const Route = createFileRoute("/_dashboard/ambassador/deck/$deckKey")({
  component: AmbassadorDeck,
});
