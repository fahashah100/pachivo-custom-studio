import { AppLink as Link } from "./link";

export function AnnouncementOffer({ discount }: { discount: number }) {
  return (
    <div className="announcement-offer">
      <Link className="announcement-offer-link" href="/products">
        <span className="announcement-track">
          {Array.from({ length: 12 }, (_, index) => (
            <span className="announcement-message" key={index} aria-hidden={index > 0 ? true : undefined}>
              <span>{discount}% off all products</span>
              <span>Free shipping</span>
            </span>
          ))}
        </span>
      </Link>
    </div>
  );
}
