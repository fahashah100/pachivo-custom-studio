import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero } from "../store/layout";
import { PortfolioGrid, QuoteBanner } from "../store/sections";
import { pageMeta } from "../store/seo";
import { useSite } from "../store/site-context";

export const Route = createFileRoute("/portfolio")({
  validateSearch: (search: Record<string, unknown>): { category?: string } => {
    const category = search["category"];
    return typeof category === "string" && category ? { category } : {};
  },
  head: () => ({
    meta: pageMeta(
      "Portfolio | PACHIVO",
      "See custom patches, hats and embroidery work made for teams, brands and businesses.",
    ),
  }),
  component: PortfolioPage,
});

function PortfolioPage() {
  const { portfolio } = useSite();
  const { category } = Route.useSearch();
  const categories = [...new Set(portfolio.map((item) => item.category).filter(Boolean))];
  const active = categories.find((name) => name === category);
  const items = active ? portfolio.filter((item) => item.category === active) : portfolio;

  return (
    <main id="main">
      <PageHero eyebrow="Portfolio" title="Our work" intro="A look at patches, hats and embroidery we have made." />
      <div className="section section-container">
        {categories.length > 1 && (
          <nav className="portfolio-filter" aria-label="Portfolio categories">
            <Link className="chip" to="/portfolio" search={{}} aria-current={active ? undefined : "true"}>All</Link>
            {categories.map((name) => (
              <Link className="chip" key={name} to="/portfolio" search={{ category: name }} aria-current={active === name ? "true" : undefined}>{name}</Link>
            ))}
          </nav>
        )}
        {items.length > 0
          ? <PortfolioGrid key={active ?? "all"} items={items} />
          : <p className="empty-note">New work is on its way. Check back soon.</p>}
      </div>
      <QuoteBanner />
    </main>
  );
}
