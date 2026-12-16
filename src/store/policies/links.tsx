import { AppLink as Link } from "../link";

export const policies = [
  { slug: "privacy", title: "Privacy Policy" },
  { slug: "terms", title: "Terms of Service" },
  { slug: "shipping", title: "Shipping Policy" },
  { slug: "returns", title: "Returns & Refunds" },
] as const;

export function PolicyLinks({ current }: { current?: string }) {
  return (
    <nav className="policy-links" aria-label="Store policies">
      {policies.map(({ slug, title }) => (
        <Link key={slug} href={`/policies/${slug}`} aria-current={slug === current ? "page" : undefined}>
          {title}
        </Link>
      ))}
    </nav>
  );
}
