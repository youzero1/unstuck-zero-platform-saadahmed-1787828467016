import { createFileRoute } from "@tanstack/react-router";
import Preview from "@/pages/Preview";

export const Route = createFileRoute("/preview")({
  component: Preview,
});
