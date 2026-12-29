import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "../store/layout";
import { CatalogRows } from "../store/products/catalog-rows";
import { QuoteBanner } from "../store/sections";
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
    <main id="main">
      <PageHero eyebrow="Catalog" title="Product catalog" intro="Browse custom patches, hats, polo shirts, T-shirts and jackets. Request a quote to confirm options for your order." />
      <div className="catalog section-container">
        <CatalogRows showNavigation />
      </div>
      <QuoteBanner />
    </main>
  );
}
