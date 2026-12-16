import { Image } from "./image";
import { AppLink as Link } from "./link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { patches } from "./products/catalog";
import { QuoteDialog, type QuoteDialogHandle } from "./quote-dialog";
import { minimumOrderQuantity } from "./quote-quantity";
import { Icon } from "./site-icon";
import { MotionAnchor, MotionButton, Reveal } from "./motion-effects";
import { PolicyLinks } from "./policies/links";
import { Announcements, FooterBadges, Reviews, SocialLinks } from "./store-details";

const benefits = [
  "Embroidery digitizing",
  "Custom patch production",
  "Vector artwork preparation",
  "Support for business orders",
  "Bulk manufacturing",
  "Worldwide shipping",
];

const faqs = [
  {
    question: "How do I request a quote?",
    answer: "Open a listing in the catalog and select Free Quote. Include your quantity, dimensions or sizes, delivery destination, and any deadline or customization details.",
  },
  {
    question: "Is there a minimum order quantity?",
    answer: `The minimum order is ${minimumOrderQuantity} pieces.`,
  },
  {
    question: "Can I use my own logo or artwork?",
    answer: "Yes. Attach your logo, sketch or print-ready design to the quote form. If you need embroidery digitizing or vector artwork, mention it in your request.",
  },
  {
    question: "Which patch type should I choose?",
    answer: "Embroidery adds texture, woven patches work well for small lettering, and printed patches can reproduce gradients. Tell us what the patch will go on so we can help you choose a material and backing.",
  },
  {
    question: "Can I request a proof or sample?",
    answer: "If you need a digital proof or physical sample, say so in your request. Confirm availability, timing and any sample costs when you review the quote.",
  },
  {
    question: "How long will my order take?",
    answer: "Our typical turnaround is 7–14 days. Share your deadline and destination so we can confirm the schedule with your quote.",
  },
  {
    question: "Do you ship internationally?",
    answer: "Yes. Free shipping is available. Include your country and postal code in your quote request so we can confirm shipping for your order.",
  },
];

export function Home({ catalog, figures }: { catalog: ReactNode; figures: ReactNode }) {
  const dialog = useRef<QuoteDialogHandle>(null);
  const firstNavLink = useRef<HTMLAnchorElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (menuOpen) firstNavLink.current?.focus();
  }, [menuOpen]);

  function openQuote(type?: string) {
    setMenuOpen(false);
    dialog.current?.open(type);
  }

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Announcements />
      <header className="site-header" onKeyDown={(event) => {
        if (event.key === "Escape" && menuOpen) {
          setMenuOpen(false);
          menuButton.current?.focus();
        }
      }}>
        <a href="#" className="brand" aria-label="PACHIVO home">
          <Image src="/images/pachivo-logo-hq.webp" alt="PACHIVO" width={1859} height={390} unoptimized loading="eager" />
        </a>
        <nav id="main-navigation" className={`navigation ${menuOpen ? "is-open" : ""}`} aria-label="Main navigation">
          <a href="#products" ref={firstNavLink} onClick={() => setMenuOpen(false)}>Catalog</a>
          <a href="#patches" onClick={() => setMenuOpen(false)}>Patches</a>
          <a href="#jackets" onClick={() => setMenuOpen(false)}>Jackets</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
        </nav>
        <MotionButton className="button header-quote" aria-haspopup="dialog" aria-controls="quote-request" onClick={() => openQuote()}>Get quote</MotionButton>
        <button ref={menuButton} className="menu-toggle" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} aria-controls="main-navigation" onClick={() => setMenuOpen(!menuOpen)}>
          <Icon name={menuOpen ? "x" : "menu-2"} />
        </button>
      </header>

      <main id="main">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-content">
            <Reveal as="h1" id="hero-title" hero>Custom patches.<br /><em>Signature jackets.</em></Reveal>
            <Reveal as="p" className="hero-description" hero delay={0.08}>Bring your artwork to life on embroidered patches and custom jackets for teams, brands and businesses.</Reveal>
            <Reveal className="hero-actions" hero delay={0.16}>
              <MotionAnchor className="button" href="#jackets">Explore jackets <Icon name="arrow-right" /></MotionAnchor>
              <MotionButton className="button hero-quote" aria-haspopup="dialog" aria-controls="quote-request" onClick={() => openQuote()}>Get a quote</MotionButton>
            </Reveal>
          </div>
          <Reveal className="hero-visual" hero>
            <Image className="hero-image" src="/images/pachivo-varsity-hero.webp" alt="Olive varsity jacket with a raised cream chenille letter and embroidered mountain patches" width={1220} height={941} fetchPriority="high" loading="eager" sizes="(max-width: 760px) 100vw, 68vw" />
          </Reveal>
        </section>

        <div className="home-catalog section-container" id="products">
          <Reveal className="catalog-intro">
            <h2 className="display-title">The catalog</h2>
            <Link className="catalog-link" href="/products">View full catalog <Icon name="arrow-right" /></Link>
          </Reveal>
          {catalog}
        </div>

        <section className="benefits section-container" id="capabilities" aria-labelledby="benefits-title">
          <Reveal as="h2" id="benefits-title">Why Choose Pachivo?</Reveal>
          <ul className="benefit-grid" role="list">
            {benefits.map((benefit, index) => (
              <Reveal as="li" className="benefit" key={benefit} delay={(index % 3) * 0.055}>
                <Icon name="check" />
                {benefit}
              </Reveal>
            ))}
          </ul>
          {figures}
        </section>

        <Reveal as="section" className="business-cta" id="about" aria-labelledby="business-title">
          <Image className="business-image" src="/images/business.webp" alt="Detailed mountain embroidery patch on olive green fabric" width={370} height={157} sizes="(max-width: 600px) 100vw, 36vw" />
          <div className="business-copy">
            <h2 id="business-title">Need Custom Patches<br />for Your Business?</h2>
            <p>Get a tailored quote for your bulk or custom order.</p>
          </div>
          <MotionButton className="button" aria-haspopup="dialog" aria-controls="quote-request" onClick={() => openQuote()}>Get quote <Icon name="arrow-right" /></MotionButton>
        </Reveal>

        <Reviews />

        <section className="faq section-container" id="faq" aria-labelledby="faq-title">
          <Reveal as="h2" id="faq-title">Frequently asked questions</Reveal>
          <Reveal className="faq-list">
            {faqs.map(({ question, answer }) => (
              <details key={question}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </Reveal>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-main section-container">
          <div className="footer-brand">
            <a href="#" className="brand" aria-label="PACHIVO home">
              <Image src="/images/pachivo-logo-hq.webp" alt="PACHIVO" width={1859} height={390} unoptimized />
            </a>
            <p>Custom patches. Made for your brand.</p>
            <p className="footer-description">Quality craftsmanship, reliable manufacturing and a personal approach to every order.</p>
          </div>
          <nav className="footer-links" aria-label="Patch types">
            <h2 className="eyebrow">Our patches</h2>
            {patches.map(({ slug, name }) => (
              <button key={slug} onClick={() => openQuote(name)}>{name}</button>
            ))}
          </nav>
          <nav className="footer-links" aria-label="Footer navigation">
            <h2 className="eyebrow">Explore</h2>
            <Link href="/products">Product catalog</Link>
            <a href="#capabilities">Capabilities</a>
            <a href="#about">About Pachivo</a>
            <a href="#faq">FAQs</a>
            <a href="#contact">Contact us</a>
          </nav>
          <div className="footer-contact" id="contact">
            <h2>Let’s make<br />something yours.</h2>
            <p>Have a design in mind?<br />Let’s bring it to life.</p>
            <div className="footer-contact-links">
              <a className="catalog-link" href="mailto:support@pachivo.co">Email support@pachivo.co</a>
            </div>
            <SocialLinks />
            <MotionButton className="button" aria-haspopup="dialog" aria-controls="quote-request" onClick={() => openQuote()}>Get quote <Icon name="arrow-right" /></MotionButton>
          </div>
        </div>
        <FooterBadges />
        <div className="section-container"><PolicyLinks /></div>
        <div className="footer-bottom section-container">
          <p>© 2026 PACHIVO. All rights reserved.</p>
          <p>Custom made. Worldwide delivered.</p>
          <a href="#">Back to top <Icon name="arrow-right" /></a>
        </div>
      </footer>

      <QuoteDialog ref={dialog} types={["Custom Jackets", ...patches.map(({ name }) => name)]} />
    </>
  );
}
