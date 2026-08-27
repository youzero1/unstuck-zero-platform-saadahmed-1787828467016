import { createFileRoute } from "@tanstack/react-router";
import PartnerApply from "@/pages/PartnerApply";

export const Route = createFileRoute("/partners/apply")({
  component: PartnerApply,
});
