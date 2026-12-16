import { AppLink as Link } from "../link";
import { Icon } from "../site-icon";
import { Reveal } from "../motion-effects";
import { jacketListings } from "./jackets";
import { ListingGrid, listingCard } from "./listing-grid";

const groups = [
  { title: "Women’s jackets", cards: jacketListings.filter(({ slug }) => slug.startsWith("womens-")).map(listingCard) },
  { title: "Men’s jackets", cards: jacketListings.filter(({ slug }) => slug.startsWith("mens-")).map(listingCard) },
];

export function JacketCollection({ detail = false }: { detail?: boolean }) {
  return (
    <section className="catalog-section jacket-collection" id="jackets" aria-labelledby="jackets-title">
      <Reveal as="header" className="collection-header">
        <h2 id="jackets-title">{detail ? "Shop by style" : "Custom jackets"}</h2>
      </Reveal>
      {groups.map(({ title, cards }) => (
        <div className="jacket-group" key={title}>
          <h3>{title}</h3>
          <ListingGrid cards={cards} heading="h4" />
        </div>
      ))}
      {!detail && (
        <Link className="button catalog-more" href="/products/jackets">More about custom jackets <Icon name="arrow-right" /></Link>
      )}
    </section>
  );
}
