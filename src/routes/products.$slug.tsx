import { createFileRoute, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { Image } from "../store/image";
import { AppLink as Link } from "../store/link";
import { Reveal, Stagger } from "../store/motion-effects";
import { StoreNotFound } from "../store/not-found";
import { JacketCollection } from "../store/products/jacket-collection";
import { QuoteButton } from "../store/quote-dialog";
import { QuoteBanner } from "../store/sections";
import { pageMeta } from "../store/seo";
import { siteQueryOptions, useSite } from "../store/site-context";

export const Route = createFileRoute("/products/$slug")({
  loader: async ({ params, context }) => {
    const { products } = await context.queryClient.fetchQuery(siteQueryOptions);
    const listing = products.find((item) => item.slug === params.slug);
    if (!listing) throw notFound();
    return listing;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? pageMeta(`${loaderData.name} | PACHIVO`, loaderData.description)
      : [{ title: "PACHIVO" }, { name: "robots", content: "noindex" }],
  }),
  component: ListingPage,
  notFoundComponent: StoreNotFound,
  errorComponent: ListingError,
});

function ListingError({ error }: ErrorComponentProps) {
  console.error(error);
  return (
    <main id="main" className="policy-page section-container">
      <h1>This page didn’t load</h1>
      <Link className="catalog-link" href="/products">Back to catalog</Link>
    </main>
  );
}

function ListingPage() {
  const { slug, name, description, image, gallery, styles, category } = Route.useLoaderData();
  const { general } = useSite();
  const isJacket = category.endsWith("jackets");
  const facts = [
    `${general.minimumOrder}-piece minimum order`,
    general.turnaround,
    ...(general.discount > 0 ? [`${general.discount}% off right now`] : []),
    "Use your own logo or artwork",
  ].filter(Boolean);

  return (
    <main id="main">
      <div className="catalog section-container">
        <Link className="catalog-link catalog-back" href={isJacket ? "/products/jackets#jackets" : "/products"}>
          {isJacket ? "Back to jackets" : "Back to catalog"}
        </Link>
        <div className={image ? "listing-detail" : "listing-detail-text"} id="product-photo-1">
          {image && (
            <Reveal as="figure" className="listing-photo" hero>
              <Image src={image.src} alt={image.alt} width={image.width} height={image.height} fetchPriority="high" loading="eager" />
            </Reveal>
          )}
          <Reveal className="listing-detail-copy" hero delay={0.08}>
            <p className="eyebrow">{isJacket ? "Custom jackets" : category === "patches" ? "Custom patches" : "Custom apparel"}</p>
            <h1>{name}</h1>
            <p>{description}</p>
            {styles.length > 0 && (
              <div className="listing-options">
                <h2>Styles to ask about</h2>
                <ul className="listing-styles" role="list">
                  {styles.map((style) => <li className="chip" key={style}>{style}</li>)}
                </ul>
              </div>
            )}
            <ul className="listing-facts" role="list">
              {facts.map((fact) => <li key={fact}><Check aria-hidden="true" />{fact}</li>)}
            </ul>
            <QuoteButton className="catalog-quote" listing={name}>Free Quote</QuoteButton>
          </Reveal>
        </div>
        {slug === "jackets" && <JacketCollection detail />}
        {gallery.length > 0 && (
          <section className="catalog-section" aria-labelledby={`${slug}-gallery`}>
            <header className="section-head"><h2 id={`${slug}-gallery`}>More examples</h2></header>
            <Stagger className="catalog-grid" role="list">
              {gallery.map((photo, index) => (
                <li key={`${photo.src}-${index}`} id={`product-photo-${index + 2}`}>
                  <figure>
                    <div className="catalog-card-image">
                      <Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} />
                    </div>
                    {photo.alt && <figcaption className="catalog-reference-caption">{photo.alt}</figcaption>}
                  </figure>
                </li>
              ))}
            </Stagger>
          </section>
        )}
      </div>
      <QuoteBanner />
    </main>
  );
}
