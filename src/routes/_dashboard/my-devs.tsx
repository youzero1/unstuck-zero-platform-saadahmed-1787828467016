import { createFileRoute } from "@tanstack/react-router";
import MyDevs from "@/pages/MyDevs";

export const Route = createFileRoute("/_dashboard/my-devs")({
  component: MyDevs,
});
