import { createFileRoute } from "@tanstack/react-router";
import DevProfile from "@/pages/DevProfile";

export const Route = createFileRoute("/_dashboard/dev/$id")({
  component: DevProfile,
});
