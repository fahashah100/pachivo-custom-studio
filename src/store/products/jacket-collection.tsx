import { ArrowRight } from "lucide-react";
import { AppLink as Link } from "../link";
import { Reveal } from "../motion-effects";
import { useSite } from "../site-context";
import { ListingGrid, listingCard } from "./listing-grid";

export function JacketCollection({ detail = false }: { detail?: boolean }) {
  const { products } = useSite();
  const groups = [
    { title: "Women’s jackets", cards: products.filter(({ category }) => category === "womens-jackets").map(listingCard) },
    { title: "Men’s jackets", cards: products.filter(({ category }) => category === "mens-jackets").map(listingCard) },
  ].filter(({ cards }) => cards.length > 0);
  if (!groups.length) return null;

  return (
    <section className="catalog-section jacket-collection" id="jackets" aria-labelledby="jackets-title">
      <Reveal as="header" className="section-head">
        <p className="eyebrow">Outerwear</p>
        <h2 id="jackets-title">{detail ? "Shop by style" : "Custom jackets"}</h2>
      </Reveal>
      {groups.map(({ title, cards }) => (
        <div className="jacket-group" key={title}>
          <h3>{title}</h3>
          <ListingGrid cards={cards.map(({ href, name, image }) => ({ href, name, image }))} heading="h4" cover />
        </div>
      ))}
      {!detail && (
        <Link className="button button--ghost catalog-more" href="/products/jackets">More about custom jackets <ArrowRight aria-hidden="true" /></Link>
      )}
    </section>
  );
}
