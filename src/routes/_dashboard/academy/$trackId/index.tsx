import { createFileRoute } from "@tanstack/react-router";
import AcademyTrack from "@/pages/academy/AcademyTrack";

export const Route = createFileRoute("/_dashboard/academy/$trackId/")({
  component: AcademyTrack,
});
