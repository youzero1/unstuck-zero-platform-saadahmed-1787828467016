import { createFileRoute } from "@tanstack/react-router";
import Certificate from "@/pages/Certificate";

export const Route = createFileRoute("/certificate/$publicId")({
  component: Certificate,
});
