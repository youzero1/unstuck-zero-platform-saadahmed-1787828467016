import { createFileRoute } from "@tanstack/react-router";
import ProtectedRoute from "@/components/ProtectedRoute";
import Session from "@/pages/Session";

export const Route = createFileRoute("/session/$id")({
  component: () => (
    <ProtectedRoute>
      <Session />
    </ProtectedRoute>
  ),
});
