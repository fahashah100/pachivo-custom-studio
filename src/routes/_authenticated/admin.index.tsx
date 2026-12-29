import { createFileRoute } from "@tanstack/react-router";
import { SettingsAdmin } from "@/admin/content";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: SettingsAdmin,
});
