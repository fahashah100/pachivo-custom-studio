import { createFileRoute } from "@tanstack/react-router";
import { Reveal } from "../store/motion-effects";
import { CatalogRows } from "../store/products/catalog-rows";
import { pageMeta } from "../store/seo";

export const Route = createFileRoute("/products/")({
  head: () => ({
    meta: pageMeta(
      "Product Catalog | PACHIVO",
      "Browse custom patches, hats, polo shirts, T-shirts and jackets from Pachivo.",
    ),
  }),
  component: CatalogPage,
});

function CatalogPage() {
  return (
    <>
      <Reveal className="catalog-heading" hero>
        <h1 className="display-title">Product catalog</h1>
        <p>Browse custom patches, hats, polo shirts, T-shirts and jackets. Request a quote to confirm options for your order.</p>
      </Reveal>
      <CatalogRows showNavigation />
    </>
  );
}
