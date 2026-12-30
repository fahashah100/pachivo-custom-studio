import { ArrowRight, Check } from "lucide-react";
import { useRef } from "react";
import { Image } from "./image";
import { AppLink as Link } from "./link";
import { Reveal, Stagger, useMotion } from "./motion-effects";
import { JacketCollection } from "./products/jacket-collection";
import { ListingGrid } from "./products/listing-grid";
import { QuoteButton } from "./quote-dialog";
import { Benefits, PortfolioGrid, QuoteBanner, Reviews, SeeAll } from "./sections";
import { useSite } from "./site-context";
import { StoreFigures } from "./store-figures";
import { Ticker } from "./ticker";

export function Home() {
  const { home, products, portfolio } = useSite();
  const hero = useRef<HTMLElement>(null);
  const patches = products.filter(({ category }) => category === "patches");
  const apparel = products.filter(({ category }) => category === "apparel");
  const tiles = [
    ...(patches[0] ? [{ href: "/products/patches", title: "Custom patches", image: patches[0].image, note: `${patches.length} patch types` }] : []),
    ...apparel.map(({ slug, name, image, styles }) => ({ href: `/products/${slug}`, title: name, image, note: styles.length ? `${styles.length} styles` : "" })),
  ];

  // The hero photo settles into place, then drifts slowly as the page scrolls.
  useMotion(hero, ({ gsap }, element) => {
    const photo = element.querySelector(".hero-image");
    if (!photo) return;
    gsap.from(photo, { scale: 1.12, duration: 1.6, ease: "power3.out" });
    gsap.to(photo, { yPercent: 10, ease: "none", scrollTrigger: { trigger: element, start: "top top", end: "bottom top", scrub: true } });
  });

  return (
    <main id="main">
      <section className="hero" aria-labelledby="hero-title" ref={hero}>
        <div className="hero-content">
          <Reveal as="p" className="eyebrow" hero>Custom made · Worldwide delivered</Reveal>
          <Reveal as="h1" id="hero-title" hero delay={0.05}>{home.heroTitle}<br /><em>{home.heroAccent}</em></Reveal>
          <Reveal as="p" className="hero-description" hero delay={0.12}>{home.heroText}</Reveal>
          <Reveal className="hero-actions" hero delay={0.2}>
            <QuoteButton>Get a free quote</QuoteButton>
            <Link className="button button--outline-light" href="/products">Browse products <ArrowRight aria-hidden="true" /></Link>
          </Reveal>
          {home.trust.length > 0 && (
            <Reveal as="ul" className="hero-trust" role="list" hero delay={0.28}>
              {home.trust.map((item) => <li key={item}><Check aria-hidden="true" />{item}</li>)}
            </Reveal>
          )}
        </div>
        <div className="hero-visual">
          <Image className="hero-image" src="/images/hero-patch-jacket.webp" alt="A black leather jacket covered with embroidered patches on a workbench beside thread, scissors and loose patches" width={1600} height={800} fetchPriority="high" loading="eager" />
        </div>
      </section>

      <Ticker className="ticker--benefits" items={home.benefits} label="What we do" />

      <section className="section section-container" aria-labelledby="categories-title">
        <Reveal as="header" className="section-head">
          <p className="eyebrow">Shop by category</p>
          <h2 id="categories-title">What can we make for you?</h2>
        </Reveal>
        <Stagger className="category-grid" role="list">
          {tiles.map(({ href, title, image, note }) => (
            <li key={href}>
              <Link className="category-tile" href={href}>
                {image && <span className="category-tile-image"><Image src={image.src} alt="" width={image.width} height={image.height} /></span>}
                <span className="category-tile-copy">
                  <strong>{title}</strong>
                  {note && <span>{note}</span>}
                </span>
                <ArrowRight aria-hidden="true" />
              </Link>
            </li>
          ))}
        </Stagger>
      </section>

      {patches.length > 0 && (
        <section className="section section--tint" id="patches" aria-labelledby="patches-title">
          <div className="section-container">
            <Reveal as="header" className="section-head">
              <p className="eyebrow">Most requested</p>
              <h2 id="patches-title">Popular patches</h2>
            </Reveal>
            <ListingGrid cards={patches.slice(0, 8).map(({ slug, name, image }) => ({ href: `/products/${slug}`, name, image }))} cover />
            <SeeAll href="/products/patches">See all patches</SeeAll>
          </div>
        </section>
      )}

      <div className="section section-container"><JacketCollection /></div>

      {home.steps.length > 0 && (
        <section className="section section--dark" aria-labelledby="steps-title">
          <div className="section-container">
            <Reveal as="header" className="section-head">
              <p className="eyebrow">How it works</p>
              <h2 id="steps-title">From artwork to your door</h2>
            </Reveal>
            <Stagger as="ol" className="steps" role="list">
              {home.steps.map(({ title, text }, index) => (
                <li key={title}>
                  <span className="step-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </Stagger>
          </div>
        </section>
      )}

      {portfolio.length > 0 && (
        <section className="section section-container" aria-labelledby="portfolio-title">
          <Reveal as="header" className="section-head">
            <p className="eyebrow">Portfolio</p>
            <h2 id="portfolio-title">Recent work</h2>
          </Reveal>
          <PortfolioGrid items={portfolio.slice(0, 4)} />
          <SeeAll href="/portfolio">View the portfolio</SeeAll>
        </section>
      )}

      <section className="section section--tint" id="capabilities" aria-labelledby="benefits-title">
        <div className="section-container">
          <Benefits title="Why choose Pachivo?" />
          <StoreFigures figures={home.figures} />
        </div>
      </section>

      <Reviews />
      <QuoteBanner />

      {home.faqs.length > 0 && (
        <section className="faq section section-container" id="faq" aria-labelledby="faq-title">
          <Reveal as="header" className="section-head section-head--center">
            <p className="eyebrow">FAQs</p>
            <h2 id="faq-title">Frequently asked questions</h2>
          </Reveal>
          <Reveal className="faq-list">
            {home.faqs.map(({ question, answer }) => (
              <details key={question}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </Reveal>
        </section>
      )}
    </main>
  );
}
