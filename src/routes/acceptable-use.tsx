import { createFileRoute } from "@tanstack/react-router";
import AcceptableUse from "@/pages/AcceptableUse";

export const Route = createFileRoute("/acceptable-use")({
  component: AcceptableUse,
});
