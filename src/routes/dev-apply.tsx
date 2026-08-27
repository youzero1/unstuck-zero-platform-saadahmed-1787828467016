import { createFileRoute } from "@tanstack/react-router";
import DevApply from "@/pages/DevApply";

export const Route = createFileRoute("/dev-apply")({
  component: DevApply,
});
