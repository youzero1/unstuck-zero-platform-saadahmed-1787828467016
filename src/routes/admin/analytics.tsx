import { createFileRoute } from "@tanstack/react-router";
import ProtectedRoute from "@/components/ProtectedRoute";
import AdminLayout from "@/pages/admin/AdminLayout";
import AdminAnalytics from "@/pages/admin/Analytics";

export const Route = createFileRoute("/admin/analytics")({
  component: () => (
    <ProtectedRoute>
      <AdminLayout>
        <AdminAnalytics />
      </AdminLayout>
    </ProtectedRoute>
  ),
});
