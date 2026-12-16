import type { Listing } from "./catalog";

const jacketSpecs = [
  ["womens-varsity", "Women’s Varsity Jacket", "Burgundy varsity jacket with cream sleeves and striped ribbing"],
  ["womens-bomber", "Women’s Quilted Bomber", "Black zip-front bomber with diamond quilting"],
  ["womens-windbreaker", "Women’s Cropped Windbreaker", "Ivory cropped windbreaker with a hood and adjustable waist"],
  ["mens-varsity", "Men’s Varsity Jacket", "Forest green varsity jacket with cream sleeves and striped ribbing"],
  ["mens-bomber", "Men’s Classic Bomber", "Olive zip-front bomber with a sleeve pocket"],
  ["mens-biker", "Men’s Leather Biker Jacket", "Black leather jacket with an asymmetric zipper and lapel collar"],
  ["mens-windbreaker", "Men’s Hooded Windbreaker", "Navy zip-front windbreaker with a drawstring hood"],
] as const;

export const jacketListings: Listing[] = jacketSpecs.map(([style, name, description]) => ({
  slug: `${style}-jacket`,
  name,
  description: `${description}. Request a quote for sizing, custom artwork and bulk orders.`,
  image: { src: `/images/catalog/jackets/${style}.webp`, alt: description, width: 443, height: 443 },
}));
