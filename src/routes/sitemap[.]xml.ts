import { createFileRoute } from "@tanstack/react-router";
import { policies } from "../store/site-types";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const { fetchProductSlugs } = await import("../lib/site.server");
        const listingPaths = (await fetchProductSlugs()).map((slug) => `/products/${slug}`);
        const policyPaths = policies.map(({ slug }) => `/policies/${slug}`);
        const paths = ["/", "/products", "/products/patches", ...listingPaths, "/portfolio", "/about", "/contact", ...policyPaths];
        const urls = paths.map((path) => `<url>\n<loc>https://pachivo.co${path}</loc>\n</url>`).join("\n");
        return new Response(
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
          { headers: { "Content-Type": "application/xml" } },
        );
      },
    },
  },
});
