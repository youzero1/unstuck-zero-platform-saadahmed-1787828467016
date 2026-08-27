import { createFileRoute } from "@tanstack/react-router";
import AcademyQuiz from "@/pages/academy/AcademyQuiz";

export const Route = createFileRoute("/_dashboard/academy/$trackId/quiz")({
  component: AcademyQuiz,
});
