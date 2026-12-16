import { Image } from "../image";
import { AppLink as Link } from "../link";
import { ListingQuote } from "../quote-dialog";
import { Icon } from "../site-icon";
import { catalogDiscount, type Listing } from "./catalog";
import { MotionGrid } from "./motion-grid";

type ListingCard = Pick<Listing, "name" | "image"> & {
  href: string;
  description?: string;
};

export function listingCard(listing: Listing): ListingCard {
  return { ...listing, href: `/products/${listing.slug}` };
}

export function ListingGrid({ cards, heading: Heading = "h3" }: { cards: ListingCard[]; heading?: "h3" | "h4" }) {
  return (
    <MotionGrid>
      {cards.map(({ href, name, description, image }) => (
        <li key={href}>
          <span className="catalog-discount">{catalogDiscount}% off</span>
          <Link className="catalog-card" href={href} aria-label={`See more about ${name}`}>
            {image && (
              <div className="catalog-card-image">
                <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes={Heading === "h4"
                  ? "(max-width: 1000px) 42vw, (max-width: 1440px) 28vw, 400px"
                  : "(max-width: 1000px) 42vw, (max-width: 1440px) 20vw, 290px"} />
              </div>
            )}
            <Heading>{name}</Heading>
            {description && <p>{description}</p>}
            <span className="catalog-link">See more <Icon name="arrow-right" /></span>
          </Link>
          <ListingQuote name={name} />
        </li>
      ))}
    </MotionGrid>
  );
}
