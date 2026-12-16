import { patches, type CatalogImage, type Listing } from "./catalog";
import hashoImages from "./hasho-images.json";
import { jacketListings } from "./jackets";

const additionalPatches: Listing[] = [
  {
    slug: "printed-patches",
    name: "Printed Patches",
    description: "Use full-color artwork for patches with illustrations, gradients or fine details.",
  },
  {
    slug: "bullion-patches",
    name: "Bullion Patches",
    description: "Raised metallic embroidery for crests, emblems and formal uniforms.",
  },
  {
    slug: "hook-and-loop-patches",
    name: "Hook-and-Loop Patches",
    description: "Removable patches for uniforms, bags and gear with a matching loop panel.",
  },
  {
    slug: "jacket-patches",
    name: "Jacket Patches",
    description: "Specify a chest, sleeve or back placement to size your patch for the jacket.",
  },
];

const apparel: Listing[] = [
  {
    slug: "jackets",
    name: "Custom Jackets",
    description: "Choose a jacket style and specify where your logo, embroidery or patches should go.",
    styles: ["Varsity and letterman jackets", "Bomber jackets", "Windbreakers", "Biker jackets"],
  },
  {
    slug: "polo-shirts",
    name: "Custom Polo Shirts",
    description: "Collared shirts for staff, clubs and events with space for a chest or sleeve mark.",
    styles: ["Classic piqué", "Performance knit", "Long-sleeve", "Contrast trim"],
  },
  {
    slug: "t-shirts",
    name: "Custom T-Shirts",
    description: "T-shirts for events, staff uniforms and merchandise. Include your preferred fit and fabric weight in the brief.",
    styles: ["Classic tees", "Premium tees", "Soft-hand tees"],
  },
  {
    slug: "hats",
    name: "Custom Hats",
    description: "Choose a cap profile and plan where your embroidery or patch will sit.",
    styles: ["Five-panel and six-panel caps", "Trucker caps", "Snapbacks", "Baseball caps", "Embroidered hats"],
  },
];

const poloExamples: [string, string][] = [
  ["polo-pique", "Classic Piqué Polo"],
  ["polo-performance", "Performance Polo"],
  ["polo-long-sleeve", "Long-Sleeve Polo"],
  ["polo-tipped", "Contrast-Trim Polo"],
];

const referencesByListing: Partial<Record<string, CatalogImage[]>> = {
  ...hashoImages,
  jackets: [...hashoImages.jackets, ...hashoImages["leather-jackets"]],
  "polo-shirts": [
    ...poloExamples.map(([filename, alt]) => ({ src: `/images/catalog/${filename}.webp`, alt, width: 640, height: 640 })),
    ...hashoImages["polo-shirts"],
  ],
};

function withReferenceImages(listing: Listing): Listing {
  const [cover, ...gallery] = referencesByListing[listing.slug] ?? [];
  if (!cover) return listing;

  return {
    ...listing,
    image: listing.image ?? cover,
    referenceImages: listing.image ? [cover, ...gallery] : gallery,
  };
}

export const patchListings = [...patches, ...additionalPatches].map(withReferenceImages);
export const apparelListings = apparel.map(withReferenceImages);
export const catalogListings = [...patchListings, ...apparelListings, ...jacketListings];
