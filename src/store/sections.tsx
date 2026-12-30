import { ArrowRight, Check, Star } from "lucide-react";
import { Image } from "./image";
import { AppLink as Link } from "./link";
import { Reveal, Stagger } from "./motion-effects";
import { QuoteButton } from "./quote-dialog";
import { useSite } from "./site-context";
import type { PortfolioItem } from "./site-types";

export function PortfolioGrid({ items }: { items: PortfolioItem[] }) {
  return (
    <Stagger className="portfolio-grid" role="list">
      {items.map(({ id, title, description, category, image }) => (
        <li key={id}>
          <figure className="portfolio-box">
            <div className="portfolio-photo">
              <Image src={image.src} alt={image.alt || title} width={image.width} height={image.height} />
            </div>
            <figcaption>
              {category && <span className="chip chip--solid">{category}</span>}
              <strong>{title}</strong>
              {description && <p>{description}</p>}
            </figcaption>
          </figure>
        </li>
      ))}
    </Stagger>
  );
}

export function Reviews() {
  const { reviews, home } = useSite();
  if (!reviews.length) return null;

  return (
    <section className="testimonials section" aria-labelledby="testimonials-title">
      <div className="section-container">
        <Reveal as="header" className="section-head section-head--center">
          <p className="eyebrow">Reviews</p>
          <h2 id="testimonials-title">What customers say</h2>
          {home.reviewsNote && <p className="review-disclosure">{home.reviewsNote}</p>}
        </Reveal>
        <Stagger as="div" className="testimonial-grid">
          {reviews.map(({ id, name, quote, rating, photo }) => (
            <figure key={id}>
              <span className="review-stars" role="img" aria-label={`${rating} out of 5 stars`}>
                {Array.from({ length: 5 }, (_, index) => <Star key={index} aria-hidden="true" data-filled={index < rating ? "" : undefined} />)}
              </span>
              <blockquote>{quote}</blockquote>
              <figcaption>
                {photo && <Image src={photo} alt="" width={44} height={44} />}
                {name}
              </figcaption>
            </figure>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

export function QuoteBanner() {
  const { home } = useSite();
  return (
    <Reveal as="section" className="quote-banner" aria-labelledby="quote-banner-title">
      <div className="section-container">
        <div>
          <h2 id="quote-banner-title">{home.ctaTitle}</h2>
          <p>{home.ctaText}</p>
        </div>
        <QuoteButton className="button--light">Get a quote</QuoteButton>
      </div>
    </Reveal>
  );
}

export function Benefits({ title }: { title: string }) {
  const { home } = useSite();
  if (!home.benefits.length) return null;
  return (
    <>
      <Reveal as="header" className="section-head section-head--center">
        <p className="eyebrow">Capabilities</p>
        <h2 id="benefits-title">{title}</h2>
      </Reveal>
      <Stagger className="benefit-grid" role="list">
        {home.benefits.map((benefit) => (
          <li className="benefit" key={benefit}><Check aria-hidden="true" />{benefit}</li>
        ))}
      </Stagger>
    </>
  );
}

export function SeeAll({ href, children }: { href: string; children: string }) {
  return <Link className="button button--ghost catalog-more" href={href}>{children} <ArrowRight aria-hidden="true" /></Link>;
}
