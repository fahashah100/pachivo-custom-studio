import { z } from "zod";

// Shapes of everything the admin panel can edit. Each field falls back to an empty value,
// so a missing or half-saved entry never breaks a page.
const text = z.string().catch("");
const list = z.array(z.string()).catch([]);

export const imageSchema = z.object({
  src: z.string().min(1),
  alt: text,
  width: z.number().positive().catch(500),
  height: z.number().positive().catch(500),
});
export type SiteImage = z.infer<typeof imageSchema>;

export const contactSchema = z.object({
  email: text, phone: text, whatsapp: text, address: text, hours: text, facebook: text, instagram: text,
});
export type ContactInfo = z.infer<typeof contactSchema>;

export const generalSchema = z.object({
  discount: z.number().min(0).max(100).catch(0),
  minimumOrder: z.number().int().min(1).catch(30),
  turnaround: text,
  announcements: list,
});
export type GeneralSettings = z.infer<typeof generalSchema>;

export const homeSchema = z.object({
  heroTitle: text, heroAccent: text, heroText: text,
  trust: list,
  benefits: list,
  steps: z.array(z.object({ title: text, text })).catch([]),
  figures: z.array(z.object({ label: text, value: z.number().catch(0), suffix: text })).catch([]),
  faqs: z.array(z.object({ question: text, answer: text })).catch([]),
  ctaTitle: text, ctaText: text, reviewsNote: text,
});
export type HomeContent = z.infer<typeof homeSchema>;

export const aboutSchema = z.object({
  title: text, intro: text, story: text,
  capabilities: z.array(z.object({ title: text, text })).catch([]),
});
export type AboutContent = z.infer<typeof aboutSchema>;

export const contactPageSchema = z.object({ title: text, intro: text, formTitle: text, formText: text });
export type ContactContent = z.infer<typeof contactPageSchema>;

export const policySchema = z.object({
  intro: text,
  sections: z.array(z.object({ heading: text, body: text })).catch([]),
});
export type PolicyContent = z.infer<typeof policySchema>;

export const policies = [
  { slug: "privacy", title: "Privacy Policy" },
  { slug: "terms", title: "Terms of Service" },
  { slug: "shipping", title: "Shipping Policy" },
  { slug: "returns", title: "Returns & Refunds" },
] as const;
export type PolicySlug = (typeof policies)[number]["slug"];

export const productCategories = [
  { id: "patches", label: "Custom patches" },
  { id: "apparel", label: "Apparel" },
  { id: "womens-jackets", label: "Women’s jackets" },
  { id: "mens-jackets", label: "Men’s jackets" },
] as const;
export type ProductCategory = (typeof productCategories)[number]["id"];

export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: ProductCategory;
  styles: string[];
  image: SiteImage | null;
  gallery: SiteImage[];
};
export type PortfolioItem = { id: string; title: string; description: string; category: string; image: SiteImage };
export type Review = { id: string; name: string; quote: string; rating: number; photo: string | null };

export type SiteData = {
  contact: ContactInfo;
  general: GeneralSettings;
  home: HomeContent;
  about: AboutContent;
  contactPage: ContactContent;
  policies: Record<PolicySlug, PolicyContent>;
  products: Product[];
  portfolio: PortfolioItem[];
  reviews: Review[];
};

export function parseImage(value: unknown): SiteImage | null {
  const result = imageSchema.safeParse(value);
  return result.success ? result.data : null;
}

export function parseImages(value: unknown): SiteImage[] {
  return Array.isArray(value) ? value.map(parseImage).filter((image) => image !== null) : [];
}

export function parseCategory(value: unknown): ProductCategory {
  return productCategories.find(({ id }) => id === value)?.id ?? "patches";
}

const digits = (value: string) => value.replace(/\D/g, "");
export const phoneLink = (phone: string) => `tel:+${digits(phone)}`;
export const whatsappLink = (phone: string) => `https://wa.me/${digits(phone)}`;
