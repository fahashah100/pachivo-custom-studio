import { createFileRoute, Outlet } from "@tanstack/react-router";
import { Image } from "../store/image";
import { AppLink as Link } from "../store/link";
import { PolicyLinks } from "../store/policies/links";
import { Announcements, FooterBadges, SocialLinks } from "../store/store-details";

// Shared frame for every /products page.
export const Route = createFileRoute("/products")({
  component: CatalogLayout,
});

function CatalogLayout() {
  return (
    <>
      <a className="skip-link" href="#catalog-main">Skip to content</a>
      <Announcements />
      <header className="site-header catalog-header">
        <Link href="/" className="brand" aria-label="PACHIVO home">
          <Image src="/images/pachivo-logo-hq.webp" alt="PACHIVO" width={1859} height={390} unoptimized />
        </Link>
        <nav aria-label="Catalog navigation">
          <Link className="catalog-link" href="/products">Catalog</Link>
        </nav>
      </header>
      <main id="catalog-main" className="catalog section-container"><Outlet /></main>
      <footer className="catalog-footer">
        <FooterBadges />
        <div className="section-container"><SocialLinks /><PolicyLinks /></div>
      </footer>
    </>
  );
}
