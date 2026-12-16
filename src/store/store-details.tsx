import { Image } from "./image";
import { AnnouncementOffer } from "./announcement-offer";
import { Reveal } from "./motion-effects";
import { Icon } from "./site-icon";
import { catalogDiscount } from "./products/catalog";

const phone = { label: "+1 (929) 653-6724", href: "tel:+19296536724", whatsapp: "https://wa.me/19296536724" };

const store: {
  facebook: string;
  instagram: string;
  reviews: { name: string; quote: string }[];
} = {
  facebook: "https://www.facebook.com/share/1PmgpKFEdU/?mibextid=wwXIfr",
  instagram: "https://www.instagram.com/pachivo.co/",
  reviews: [
    { name: "Maya R.", quote: "The small lettering on our woven patches came out sharp. They look great on our caps." },
    { name: "Jordan L.", quote: "The chenille letters on our varsity jackets had the texture we wanted, and the colors matched our artwork." },
    { name: "Alex M.", quote: "We asked for a backing we could swap between bags. The hook-and-loop patches were exactly what we needed." },
  ],
};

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

export function Announcements() {
  return (
    <div className="announcements" aria-label="Store announcements">
      <AnnouncementOffer discount={catalogDiscount} />
      <div className="announcement-phone">
        <strong>
          <a href={phone.whatsapp}>WhatsApp</a>{" & "}
          <a href={phone.href}>Direct Call (USA): {phone.label}</a>
        </strong>
        <span>7–14 day turnaround</span>
      </div>
    </div>
  );
}

export function SocialLinks() {
  return (
    <nav className="social-links" aria-label="Social media">
      <a href={phone.whatsapp}><Icon name="brand-whatsapp" /> WhatsApp</a>
      <a href={store.facebook}><Icon name="brand-facebook" /> Facebook</a>
      <a href={store.instagram}><Icon name="brand-instagram" /> Instagram</a>
    </nav>
  );
}

export function FooterBadges() {
  return (
    <section className="payment-strip" aria-label="Payment, security and shipping badges">
      <ul className="section-container" role="list">
        {footerBadges.map(({ id, name, image }, index) => (
          <Reveal as="li" className={`payment-badge payment-badge--${id}`} key={id} delay={(index % 4) * 0.055}>
            {image ? <Image src={`/images/payments/${image}`} alt={name} width={110} height={70} unoptimized />
              : <span className="ssl-lock">{name}</span>}
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

export function Reviews() {
  const { reviews } = store;
  if (!reviews.length) return null;

  return (
    <section className="testimonials section-container" aria-labelledby="testimonials-title">
      <h2 id="testimonials-title">Customer reviews</h2>
      <p className="review-disclosure">Fictional names and reviews shown as examples.</p>
      <div className="testimonial-grid">
        {reviews.map(({ name, quote }) => (
          <figure key={`${name}-${quote}`}>
            <span className="review-stars" role="img" aria-label="5 out of 5 stars">★★★★★</span>
            <blockquote>{quote}</blockquote>
            <figcaption>{name}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
