import { createFileRoute } from "@tanstack/react-router";
import AcademyLesson from "@/pages/academy/AcademyLesson";

export const Route = createFileRoute("/_dashboard/academy/$trackId/$lessonId")({
  component: AcademyLesson,
});
