import { createFileRoute } from "@tanstack/react-router";
import RetainerDashboardPage from "@/pages/RetainerDashboard";

export const Route = createFileRoute("/_dashboard/retainer/$id")({
  component: RetainerDashboardPage,
});
