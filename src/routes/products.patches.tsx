import { createFileRoute } from "@tanstack/react-router";
import { AppLink as Link } from "../store/link";
import { patchListings } from "../store/products/catalog-sections";
import { ListingGrid, listingCard } from "../store/products/listing-grid";
import { pageMeta } from "../store/seo";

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
  return (
    <>
      <Link className="catalog-link catalog-back" href="/products#patches">Back to catalog</Link>
      <h1>Custom Patches</h1>
      <div className="catalog-section" id="patches">
        <ListingGrid cards={patchListings.map(listingCard)} />
      </div>
    </>
  );
}
