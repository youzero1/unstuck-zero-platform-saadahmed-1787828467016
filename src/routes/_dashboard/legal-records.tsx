import { createFileRoute } from "@tanstack/react-router";
import LegalRecords from "@/pages/LegalRecords";

export const Route = createFileRoute("/_dashboard/legal-records")({
  component: LegalRecords,
});
