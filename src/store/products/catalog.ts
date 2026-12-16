export const catalogDiscount = 40;

export type CatalogImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type Listing = {
  slug: string;
  name: string;
  description: string;
  image?: CatalogImage;
  examples?: CatalogImage[];
  referenceImages?: CatalogImage[];
  styles?: string[];
};

function photo(name: string, alt: string, width: number, height: number): CatalogImage {
  return { src: `/images/catalog/${name}.webp`, alt, width, height };
}

export const patches: Listing[] = [
  {
    slug: "embroidered-patches",
    name: "Embroidery",
    description: "Thick threads are stitched onto a fabric backing, typically twill, to give these patches their raised texture.",
    image: photo("embroidery", "Round embroidered mountain landscape patch with a striped sunset", 504, 571),
    examples: [photo("embroidered-patches-detail", "Burgundy and gold embroidered lettering patch", 1334, 1335)],
  },
  {
    slug: "leather-patches",
    name: "Leather",
    description: "Artwork is engraved into genuine or faux leather for a crisp, textured finish on hats, denim and apparel.",
    image: photo("leather", "Engraved leather patch with cursive text against a cowhide pattern", 504, 571),
    examples: [photo("leather-patches-detail", "Hexagonal brown leather patch with an engraved bicycle-shop design", 1334, 1335)],
  },
  {
    slug: "chenille-patches",
    name: "Chenille Patches",
    description: "Loops of thick yarn form a plush, raised surface over a felt backing. This texture is commonly used on varsity jackets.",
    image: photo("pachivo-chenille", "Rust and cream letter P chenille patch with a raised loop pile", 800, 1000),
    examples: [photo("chenille-patches-detail", "Colorful chenille patch with bold Big Bank lettering", 1334, 1335)],
  },
  {
    slug: "sublimated-patches",
    name: "Sublimation",
    description: "Heat transfers full-color artwork into smooth fabric, capturing photo detail and gradual color transitions.",
    image: photo("sublimation", "Full-color mountain and lake patch on green fabric", 504, 571),
    examples: [photo("sublimated-patches-detail", "Red shield patch with detailed volunteer firefighter artwork", 1334, 1335)],
  },
  {
    slug: "woven-patches",
    name: "Woven Patches",
    description: "Fine threads form the patch and its design in the same weave. The flat surface can show small lettering and sharp lines.",
    image: photo("woven-patches", "Stack of round black and white Victorymade Goods woven patches", 504, 571),
    examples: [photo("woven-patches-detail", "Round black and gold woven brewing patch", 1334, 1335)],
  },
  {
    slug: "pvc-patches",
    name: "PVC Patches",
    description: "Colored PVC is cast in a custom mold to make flexible, waterproof patches for tactical gear and outdoor apparel.",
    image: photo("pvc-patches", "Hand holding a molded round PVC unit patch against a yellow background", 504, 571),
    examples: [photo("pvc-patches-detail", "Molded PVC patch with an orange astronaut suit and raised lettering", 1334, 1335)],
  },
  {
    slug: "3d-puff-patches",
    name: "3d Puff Patches",
    description: "Embroidery stitched over foam creates a firm, raised design for caps, jackets and other garments.",
    image: photo("3d-puff-patches", "Raised blue lettering outlined in white on gray fabric", 504, 571),
    examples: [photo("3d-puff-patches-detail", "Raised orange and white letter patch", 1334, 1335)],
  },
  {
    slug: "tpu-patches",
    name: "TPU Patches",
    description: "Thermoplastic polyurethane makes lightweight, flexible emblems with crisp lines and raised details. They can be heat-applied or sewn on.",
    image: photo("tpu-patches", "Round iridescent TPU emblem with black lettering", 504, 571),
  },
  {
    slug: "sequin-patches",
    name: "Sequin Patches",
    description: "Small reflective discs are stitched onto a fabric base to add shimmer and texture to statement pieces.",
    image: photo("sequin-patches", "Red sequined POW lettering patch on gray fabric", 504, 571),
  },
];
