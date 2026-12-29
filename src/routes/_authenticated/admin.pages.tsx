import { createFileRoute } from "@tanstack/react-router";
import { PagesAdmin } from "@/admin/content";

export const Route = createFileRoute("/_authenticated/admin/pages")({
  component: PagesAdmin,
});
