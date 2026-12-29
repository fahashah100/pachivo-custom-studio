import { ArrowRight } from "lucide-react";
import { AppLink as Link } from "../link";
import { Reveal } from "../motion-effects";
import { useSite } from "../site-context";
import { JacketCollection } from "./jacket-collection";
import { ListingGrid, listingCard, type ListingCard } from "./listing-grid";

type Row = { id: string; title: string; href: string; cards: ListingCard[]; cover?: boolean };

function CatalogRow({ id, title, href, cards, cover = false }: Row) {
  return (
    <section className="catalog-section" id={id} aria-labelledby={`${id}-title`}>
      <Reveal as="header" className="section-head">
        <h2 id={`${id}-title`}>{title}</h2>
      </Reveal>
      <ListingGrid cards={cards} cover={cover} />
      <Link className="button button--ghost catalog-more" href={href} aria-label={`See more ${title.toLowerCase()}`}>
        See more <ArrowRight aria-hidden="true" />
      </Link>
    </section>
  );
}

// The full catalog: patches, jackets, then one row per apparel listing.
export function CatalogRows({ showNavigation = false }: { showNavigation?: boolean }) {
  const { products } = useSite();
  const patchRow: Row = {
    id: "patches",
    title: "Custom patches",
    href: "/products/patches",
    cards: products.filter(({ category }) => category === "patches").slice(0, 8).map(({ slug, name, image }) => ({ href: `/products/${slug}`, name, image })),
    cover: true,
  };
  const apparelRows: Row[] = products
    .filter(({ category, slug }) => category === "apparel" && slug !== "jackets")
    .map(({ slug, name, image, gallery }) => {
      const href = `/products/${slug}`;
      const photos = [...(image ? [image] : []), ...gallery];
      return {
        id: slug,
        title: name,
        href,
        cards: photos.slice(0, 4).map((photo, index) => ({
          href: `${href}#product-photo-${index + 1}`,
          name: photo.alt || name,
          image: photo,
        })),
      };
    });
  const hasJackets = products.some(({ category }) => category.endsWith("jackets"));
  const links = [patchRow, ...(hasJackets ? [{ id: "jackets", title: "Custom jackets" }] : []), ...apparelRows];

  return (
    <>
      {showNavigation && (
        <nav className="catalog-section-links" aria-label="Product categories">
          {links.map(({ id, title }) => <a className="chip" href={`#${id}`} key={id}>{title}</a>)}
        </nav>
      )}
      {patchRow.cards.length > 0 && <CatalogRow {...patchRow} />}
      <JacketCollection />
      {apparelRows.map((row) => <CatalogRow key={row.id} {...row} />)}
    </>
  );
}
