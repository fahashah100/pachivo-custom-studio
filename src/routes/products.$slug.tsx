import { createFileRoute, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { Image } from "../store/image";
import { AppLink as Link } from "../store/link";
import { Reveal } from "../store/motion-effects";
import { StoreNotFound } from "../store/not-found";
import { catalogListings } from "../store/products/catalog-sections";
import { JacketCollection } from "../store/products/jacket-collection";
import { jacketListings } from "../store/products/jackets";
import { ListingQuote } from "../store/quote-dialog";
import { pageMeta } from "../store/seo";

export const Route = createFileRoute("/products/$slug")({
  loader: ({ params }) => {
    const listing = catalogListings.find((item) => item.slug === params.slug);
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
    <>
      <h1>This page didn’t load</h1>
      <Link className="catalog-link" href="/products">Back to catalog</Link>
    </>
  );
}

function ListingPage() {
  const { slug, name, description, image, examples, referenceImages, styles } = Route.useLoaderData();
  const isJacket = jacketListings.some((listing) => listing.slug === slug);

  return (
    <>
      <Link className="catalog-link catalog-back" href={isJacket ? "/products/jackets#jackets" : "/products"}>
        {isJacket ? "Back to jackets" : "Back to catalog"}
      </Link>
      <div className={image ? "listing-detail" : "listing-detail-text"} id="product-photo-1">
        <Reveal className="listing-detail-copy" hero>
          <h1>{name}</h1>
          <p>{description}</p>
          {styles && (
            <div className="listing-options">
              <h2>Styles to ask about</h2>
              <ul className="listing-styles" role="list">
                {styles.map((style) => <li key={style}>{style}</li>)}
              </ul>
            </div>
          )}
          <ListingQuote name={name} />
        </Reveal>
        {image && (
          <Reveal as="figure" className="listing-photo" hero delay={0.08}>
            <Image src={image.src} alt={image.alt} width={image.width} height={image.height} fetchPriority="high" loading="eager" />
          </Reveal>
        )}
      </div>
      {slug === "jackets" && <JacketCollection detail />}
      {examples && (
        <section className="catalog-section" aria-labelledby={`${slug}-examples`}>
          <h2 id={`${slug}-examples`}>More examples</h2>
          <ul className="catalog-grid">
            {examples.map((example) => (
              <li key={example.src} className="catalog-example">
                <Image src={example.src} alt={example.alt} width={example.width} height={example.height} />
              </li>
            ))}
          </ul>
        </section>
      )}
      {referenceImages && referenceImages.length > 0 && (
        <section className="catalog-section" aria-labelledby={`${slug}-references`}>
          <h2 id={`${slug}-references`}>Reference images</h2>
          <ul className="catalog-grid" role="list">
            {referenceImages.map((reference, index) => (
              <li key={reference.src} id={`product-photo-${index + 2}`}>
                <figure>
                  <div className="catalog-card-image">
                    <Image src={reference.src} alt={reference.alt} width={reference.width} height={reference.height} />
                  </div>
                  <figcaption className="catalog-reference-caption">{reference.alt}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
