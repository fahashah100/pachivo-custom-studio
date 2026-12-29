import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "../store/layout";
import { AppLink as Link } from "../store/link";
import { ListingGrid, listingCard } from "../store/products/listing-grid";
import { QuoteBanner } from "../store/sections";
import { pageMeta } from "../store/seo";
import { useSite } from "../store/site-context";

export const Route = createFileRoute("/products/patches")({
  head: () => ({
    meta: pageMeta(
      "Custom Patches | PACHIVO",
      "Explore custom embroidered, woven, PVC, leather, chenille and printed patches from Pachivo.",
    ),
  }),
  component: PatchesPage,
});

function PatchesPage() {
  const { products } = useSite();
  return (
    <main id="main">
      <PageHero eyebrow="Catalog" title="Custom patches" intro="Embroidered, woven, PVC, leather, chenille and printed patches, made from your artwork." />
      <div className="catalog section-container">
        <Link className="catalog-link catalog-back" href="/products#patches">Back to catalog</Link>
        <div className="catalog-section" id="patches">
          <ListingGrid cards={products.filter(({ category }) => category === "patches").map(listingCard)} cover />
        </div>
      </div>
      <QuoteBanner />
    </main>
  );
}
