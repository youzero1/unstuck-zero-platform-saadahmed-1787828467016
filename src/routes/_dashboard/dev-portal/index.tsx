import { createFileRoute } from "@tanstack/react-router";
import DevPortal from "@/pages/DevPortal";

export const Route = createFileRoute("/_dashboard/dev-portal/")({
  component: DevPortal,
});
