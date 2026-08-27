import { createFileRoute } from "@tanstack/react-router";
import PartnerAdmin from "@/pages/PartnerAdmin";

export const Route = createFileRoute("/_dashboard/partner/")({
  component: PartnerAdmin,
});
