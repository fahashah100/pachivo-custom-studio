import { createFileRoute } from "@tanstack/react-router";
import { Home } from "../store/home";
import { CatalogRows } from "../store/products/catalog-rows";
import { patchListings } from "../store/products/catalog-sections";
import { jacketListings } from "../store/products/jackets";
import { pageMeta } from "../store/seo";
import { StoreFigures } from "../store/store-figures";

// Homepage figures shown under "Why Choose Pachivo?".
const figures = [
  { label: "Happy customers", value: 10_000, suffix: "+" },
  { label: "Custom patch types", value: patchListings.length },
  { label: "Jacket styles", value: jacketListings.length },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: pageMeta(
      "PACHIVO | Custom Patches & Jackets",
      "Shop custom jackets and embroidered, woven, PVC, leather and chenille patches for teams, brands and businesses.",
    ),
    links: [{ rel: "preload", as: "image", href: "/images/pachivo-varsity-hero.webp", fetchPriority: "high" }],
  }),
  component: HomePage,
});

function HomePage() {
  return <Home catalog={<CatalogRows />} figures={<StoreFigures figures={figures} />} />;
}
