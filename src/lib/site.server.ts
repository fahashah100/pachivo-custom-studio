import { supabasePublic } from "@/integrations/supabase/client.server";
import { minimumOrderQuantity } from "@/store/quote-quantity";
import {
  aboutSchema, contactPageSchema, contactSchema, generalSchema, homeSchema, parseCategory, parseImage,
  parseImages, policies, policySchema, type PolicyContent, type PolicySlug, type SiteData,
} from "@/store/site-types";

// Reads everything the public pages show. All of it is public content behind read-only policies.
export async function fetchSiteData(): Promise<SiteData> {
  const [settings, pages, products, portfolio, reviews] = await Promise.all([
    supabasePublic.from("site_settings").select("key, value"),
    supabasePublic.from("page_content").select("page, content"),
    supabasePublic.from("products").select("id, slug, name, description, category, styles, image, gallery").order("sort_order"),
    supabasePublic.from("portfolio_items").select("id, title, description, category, image").order("sort_order"),
    supabasePublic.from("reviews").select("id, name, quote, rating, photo_url").order("sort_order"),
  ]);
  const failed = [settings, pages, products, portfolio, reviews].find(({ error }) => error);
  if (failed?.error) {
    console.error("Site content could not be loaded", failed.error.message);
    throw new Error("Site content could not be loaded.");
  }

  const setting = (key: string) => settings.data?.find((row) => row.key === key)?.value ?? {};
  const page = (name: string) => pages.data?.find((row) => row.page === name)?.content ?? {};
  const policyContent = {} as Record<PolicySlug, PolicyContent>;
  for (const { slug } of policies) policyContent[slug] = policySchema.parse(page(`policy-${slug}`));

  return {
    contact: contactSchema.parse(setting("contact")),
    general: generalSchema.parse(setting("general")),
    home: homeSchema.parse(page("home")),
    about: aboutSchema.parse(page("about")),
    contactPage: contactPageSchema.parse(page("contact")),
    policies: policyContent,
    products: (products.data ?? []).map((row) => ({
      id: row.id, slug: row.slug, name: row.name, description: row.description,
      category: parseCategory(row.category), styles: row.styles,
      image: parseImage(row.image), gallery: parseImages(row.gallery),
    })),
    portfolio: (portfolio.data ?? []).flatMap((row) => {
      const image = parseImage(row.image);
      return image ? [{ id: row.id, title: row.title, description: row.description, category: row.category, image }] : [];
    }),
    reviews: (reviews.data ?? []).map((row) => ({
      id: row.id, name: row.name, quote: row.quote, rating: row.rating, photo: row.photo_url,
    })),
  };
}

// The minimum order the admin set; the quote form enforces it on the server.
export async function fetchMinimumOrder(): Promise<number> {
  try {
    const { data } = await supabasePublic.from("site_settings").select("value").eq("key", "general").maybeSingle();
    return generalSchema.parse(data?.value ?? {}).minimumOrder;
  } catch {
    return minimumOrderQuantity;
  }
}

export async function fetchProductSlugs(): Promise<string[]> {
  const { data } = await supabasePublic.from("products").select("slug").order("sort_order");
  return (data ?? []).map(({ slug }) => slug);
}
