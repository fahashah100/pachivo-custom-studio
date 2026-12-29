import { Clock, Mail, MapPin, Menu, Phone, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Image } from "./image";
import { AppLink as Link } from "./link";
import { QuoteButton } from "./quote-dialog";
import { useSite } from "./site-context";
import { Icon } from "./site-icon";
import { phoneLink, policies, whatsappLink } from "./site-types";
import { Reveal } from "./motion-effects";
import { Ticker } from "./ticker";

const pages = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const footerBadges = [
  { id: "visa", name: "Visa", image: "visa.svg" },
  { id: "mastercard", name: "Mastercard", image: "mastercard.svg" },
  { id: "paypal", name: "PayPal", image: "paypal-stacked.webp" },
  { id: "amex", name: "American Express", image: "amex.svg" },
  { id: "ssl", name: "SSL", image: null },
  { id: "stripe", name: "Stripe", image: "stripe.svg" },
  { id: "dhl", name: "DHL Express", image: "dhl-express.svg" },
  { id: "usps", name: "United States Postal Service", image: "usps.webp" },
];

function Announcements() {
  const { contact, general } = useSite();
  return (
    <div className="announcements" aria-label="Store announcements">
      <Ticker className="ticker--offer" items={general.announcements} label="Current offers" />
      {(contact.phone || general.turnaround) && (
        <div className="announcement-phone">
          {contact.whatsapp && <a href={whatsappLink(contact.whatsapp)}>WhatsApp</a>}
          {contact.phone && <a href={phoneLink(contact.phone)}>Call (USA): {contact.phone}</a>}
          {general.turnaround && <span>{general.turnaround}</span>}
        </div>
      )}
    </div>
  );
}

export function SiteHeader() {
  const { contact } = useSite();
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const update = () => header.current?.toggleAttribute("data-scrolled", window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    if (menuOpen) header.current?.querySelector<HTMLAnchorElement>(".navigation a")?.focus();
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Announcements />
      <header ref={header} className="site-header" onKeyDown={(event) => {
        if (event.key === "Escape" && menuOpen) {
          closeMenu();
          menuButton.current?.focus();
        }
      }}>
        <div className="site-header-inner">
          <Link href="/" className="brand" aria-label="PACHIVO home" onClick={closeMenu}>
            <Image src="/images/pachivo-logo-hq.webp" alt="PACHIVO" width={1859} height={390} loading="eager" />
          </Link>
          <nav id="main-navigation" className={`navigation ${menuOpen ? "is-open" : ""}`} aria-label="Main navigation">
            {pages.map(({ href, label }) => (
              <Link key={href} href={href} onClick={closeMenu}>{label}</Link>
            ))}
          </nav>
          {contact.phone && (
            <a className="header-phone" href={phoneLink(contact.phone)}><Phone aria-hidden="true" /> {contact.phone}</a>
          )}
          <QuoteButton className="header-quote" arrow={false}>Get quote</QuoteButton>
          <button ref={menuButton} className="menu-toggle" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} aria-controls="main-navigation" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </header>
    </>
  );
}

export function SocialLinks() {
  const { contact } = useSite();
  if (!contact.whatsapp && !contact.facebook && !contact.instagram) return null;
  return (
    <nav className="social-links" aria-label="Social media">
      {contact.whatsapp && <a href={whatsappLink(contact.whatsapp)}><Icon name="brand-whatsapp" /> WhatsApp</a>}
      {contact.facebook && <a href={contact.facebook}><Icon name="brand-facebook" /> Facebook</a>}
      {contact.instagram && <a href={contact.instagram}><Icon name="brand-instagram" /> Instagram</a>}
    </nav>
  );
}

export function ContactList() {
  const { contact } = useSite();
  return (
    <ul className="contact-list" role="list">
      {contact.email && <li><Mail aria-hidden="true" /><a href={`mailto:${contact.email}`}>{contact.email}</a></li>}
      {contact.phone && <li><Phone aria-hidden="true" /><a href={phoneLink(contact.phone)}>{contact.phone}</a></li>}
      {contact.address && <li><MapPin aria-hidden="true" /><span>{contact.address}</span></li>}
      {contact.hours && <li><Clock aria-hidden="true" /><span>{contact.hours}</span></li>}
    </ul>
  );
}

export function PolicyLinks({ current }: { current?: string }) {
  return (
    <nav className="policy-links" aria-label="Store policies">
      {policies.map(({ slug, title }) => (
        <Link key={slug} href={`/policies/${slug}`} aria-current={slug === current ? "page" : undefined}>{title}</Link>
      ))}
    </nav>
  );
}

export function SiteFooter() {
  const { products } = useSite();
  const patches = products.filter(({ category }) => category === "patches").slice(0, 8);

  return (
    <footer className="site-footer">
      <div className="footer-main section-container">
        <div className="footer-brand">
          <Link href="/" className="brand" aria-label="PACHIVO home">
            <Image src="/images/pachivo-logo-hq.webp" alt="PACHIVO" width={1859} height={390} />
          </Link>
          <p>Custom patches. Made for your brand.</p>
          <p className="footer-description">Quality craftsmanship, reliable manufacturing and a personal approach to every order.</p>
          <SocialLinks />
        </div>
        <nav className="footer-links" aria-label="Patch types">
          <h2 className="eyebrow">Our patches</h2>
          {patches.map(({ slug, name }) => <Link key={slug} href={`/products/${slug}`}>{name}</Link>)}
          <Link href="/products/patches">All patches</Link>
        </nav>
        <nav className="footer-links" aria-label="Footer navigation">
          <h2 className="eyebrow">Explore</h2>
          {pages.map(({ href, label }) => <Link key={href} href={href}>{label}</Link>)}
          <Link href="/products/jackets">Custom jackets</Link>
          <Link href="/#faq">FAQs</Link>
        </nav>
        <div className="footer-contact">
          <h2 className="eyebrow">Get in touch</h2>
          <ContactList />
          <QuoteButton>Get a quote</QuoteButton>
        </div>
      </div>
      <section className="payment-strip" aria-label="Payment, security and shipping badges">
        <ul className="section-container" role="list">
          {footerBadges.map(({ id, name, image }) => (
            <li className={`payment-badge payment-badge--${id}`} key={id}>
              {image ? <Image src={`/images/payments/${image}`} alt={name} width={110} height={70} />
                : <span className="ssl-lock">{name}</span>}
            </li>
          ))}
        </ul>
      </section>
      <div className="footer-bottom section-container">
        <p>© {new Date().getFullYear()} PACHIVO. All rights reserved.</p>
        <PolicyLinks />
      </div>
    </footer>
  );
}

// Dark band at the top of every inner page.
export function PageHero({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: string }) {
  return (
    <section className="page-hero">
      <Reveal className="section-container" hero>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {intro && <p className="page-hero-intro">{intro}</p>}
      </Reveal>
    </section>
  );
}
