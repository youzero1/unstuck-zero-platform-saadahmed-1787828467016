import { createFileRoute } from "@tanstack/react-router";
import Marketplace from "@/pages/Marketplace";

export const Route = createFileRoute("/_dashboard/marketplace")({
  component: Marketplace,
});
