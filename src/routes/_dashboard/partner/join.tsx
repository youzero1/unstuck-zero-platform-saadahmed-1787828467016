import { createFileRoute } from "@tanstack/react-router";
import PartnerJoin from "@/pages/PartnerJoin";

export const Route = createFileRoute("/_dashboard/partner/join")({
  component: PartnerJoin,
});
