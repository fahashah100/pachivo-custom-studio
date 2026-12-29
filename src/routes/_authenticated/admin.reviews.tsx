import { createFileRoute } from "@tanstack/react-router";
import { ReviewsAdmin } from "@/admin/collections";

export const Route = createFileRoute("/_authenticated/admin/reviews")({
  component: ReviewsAdmin,
});
