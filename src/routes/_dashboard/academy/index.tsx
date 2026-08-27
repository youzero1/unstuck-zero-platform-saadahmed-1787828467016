import { createFileRoute } from "@tanstack/react-router";
import AcademyHub from "@/pages/academy/AcademyHub";

export const Route = createFileRoute("/_dashboard/academy/")({
  component: AcademyHub,
});
