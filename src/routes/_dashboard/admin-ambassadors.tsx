import { createFileRoute } from "@tanstack/react-router";
import AdminAmbassadors from "@/pages/admin/AdminAmbassadors";

export const Route = createFileRoute("/_dashboard/admin-ambassadors")({
  component: AdminAmbassadors,
});
