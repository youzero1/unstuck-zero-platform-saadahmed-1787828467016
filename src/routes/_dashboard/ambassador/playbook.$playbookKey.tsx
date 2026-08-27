import { createFileRoute } from "@tanstack/react-router";
import AmbassadorPlaybook from "@/pages/ambassador/AmbassadorPlaybook";

export const Route = createFileRoute("/_dashboard/ambassador/playbook/$playbookKey")({
  component: AmbassadorPlaybook,
});
