import { createFileRoute } from "@tanstack/react-router";
import Vision from "@/pages/Vision";

export const Route = createFileRoute("/vision")({
  component: Vision,
});
