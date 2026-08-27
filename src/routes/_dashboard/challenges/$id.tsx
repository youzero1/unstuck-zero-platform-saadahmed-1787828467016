import { createFileRoute } from "@tanstack/react-router";
import ChallengeEngine from "@/components/ChallengeEngine";

export const Route = createFileRoute("/_dashboard/challenges/$id")({
  component: ChallengeEngine,
});
