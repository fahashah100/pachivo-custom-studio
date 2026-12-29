import { createFileRoute } from "@tanstack/react-router";
import { ProductsAdmin } from "@/admin/collections";

export const Route = createFileRoute("/_authenticated/admin/products")({
  component: ProductsAdmin,
});
