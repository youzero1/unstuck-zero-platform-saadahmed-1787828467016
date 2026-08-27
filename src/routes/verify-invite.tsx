import { createFileRoute } from "@tanstack/react-router";
import VerifyInvite from "@/pages/VerifyInvite";

export const Route = createFileRoute("/verify-invite")({
  component: VerifyInvite,
});
