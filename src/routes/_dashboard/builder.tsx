import { createFileRoute } from "@tanstack/react-router";

// Builder is persistently mounted in DashboardLayout to preserve SSE connections;
// this route intentionally renders nothing (matches the old <Route path="/builder" element={null} />).
export const Route = createFileRoute("/_dashboard/builder")({
  component: () => null,
});
