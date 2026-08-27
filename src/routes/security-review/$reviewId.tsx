import { createFileRoute } from "@tanstack/react-router";
import ProtectedRoute from "@/components/ProtectedRoute";
import SecurityReviewPage from "@/pages/SecurityReview";

export const Route = createFileRoute("/security-review/$reviewId")({
  component: () => (
    <ProtectedRoute>
      <SecurityReviewPage />
    </ProtectedRoute>
  ),
});
