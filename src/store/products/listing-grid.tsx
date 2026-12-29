import { ArrowRight } from "lucide-react";
import { Image } from "../image";
import { AppLink as Link } from "../link";
import { Stagger } from "../motion-effects";
import { QuoteButton } from "../quote-dialog";
import { useSite } from "../site-context";
import type { Product, SiteImage } from "../site-types";

export type ListingCard = { href: string; name: string; image: SiteImage | null; description?: string };

export function listingCard({ slug, name, image, description }: Product): ListingCard {
  return { href: `/products/${slug}`, name, image, description };
}

export function ListingGrid({ cards, heading: Heading = "h3", cover = false }: {
  cards: ListingCard[];
  heading?: "h3" | "h4";
  cover?: boolean;
}) {
  const { general } = useSite();
  return (
    <Stagger className={`catalog-grid listing-grid ${cover ? "listing-grid--cover" : ""}`} role="list">
      {cards.map(({ href, name, description, image }) => (
        <li key={href}>
          {general.discount > 0 && <span className="catalog-discount">{general.discount}% off</span>}
          <Link className="catalog-card" href={href} aria-label={`See more about ${name}`}>
            {image && (
              <div className="catalog-card-image">
                <Image src={image.src} alt={image.alt} width={image.width} height={image.height} />
              </div>
            )}
            <Heading>{name}</Heading>
            {description && <p>{description}</p>}
            <span className="catalog-link">See more <ArrowRight aria-hidden="true" /></span>
          </Link>
          <QuoteButton className="catalog-quote" listing={name} arrow={false}>Free Quote</QuoteButton>
        </li>
      ))}
    </Stagger>
  );
}
