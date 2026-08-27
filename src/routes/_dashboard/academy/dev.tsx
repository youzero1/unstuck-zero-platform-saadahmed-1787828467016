import { createFileRoute } from "@tanstack/react-router";
import Academy from "@/pages/academy/Academy";

export const Route = createFileRoute("/_dashboard/academy/dev")({
  component: Academy,
});
