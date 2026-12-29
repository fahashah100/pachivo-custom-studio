import { createFileRoute } from "@tanstack/react-router";
import { PortfolioAdmin } from "@/admin/collections";

export const Route = createFileRoute("/_authenticated/admin/portfolio")({
  component: PortfolioAdmin,
});
