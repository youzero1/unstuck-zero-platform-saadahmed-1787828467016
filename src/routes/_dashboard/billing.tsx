import { createFileRoute } from "@tanstack/react-router";
import Billing from "@/pages/Billing";

export const Route = createFileRoute("/_dashboard/billing")({
  component: Billing,
});
