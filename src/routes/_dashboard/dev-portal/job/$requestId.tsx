import { createFileRoute } from "@tanstack/react-router";
import DevJobView from "@/pages/DevJobView";

export const Route = createFileRoute("/_dashboard/dev-portal/job/$requestId")({
  component: DevJobView,
});
