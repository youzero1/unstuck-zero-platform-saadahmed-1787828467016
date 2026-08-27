import { createFileRoute } from "@tanstack/react-router";
import DeveloperTerms from "@/pages/DeveloperTerms";

export const Route = createFileRoute("/terms/developer")({
  component: DeveloperTerms,
});
