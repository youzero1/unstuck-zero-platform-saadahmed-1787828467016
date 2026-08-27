import { createFileRoute } from "@tanstack/react-router";
import AmbassadorEventManage from "@/pages/ambassador/AmbassadorEventManage";

export const Route = createFileRoute("/_dashboard/ambassador/event/$eventId")({
  component: AmbassadorEventManage,
});
