import { createFileRoute } from "@tanstack/react-router";
import AmbassadorCenter from "@/pages/ambassador/AmbassadorCenter";

export const Route = createFileRoute("/_dashboard/ambassador/")({
  component: AmbassadorCenter,
});
