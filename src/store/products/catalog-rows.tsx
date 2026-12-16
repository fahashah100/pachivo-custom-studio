import { AppLink as Link } from "../link";
import { Icon } from "../site-icon";
import { Reveal } from "../motion-effects";
import { apparelListings, patchListings } from "./catalog-sections";
import { JacketCollection } from "./jacket-collection";
import { ListingGrid, listingCard } from "./listing-grid";

const patchCategory = {
  id: "patches",
  title: "Custom Patches",
  href: "/products/patches",
  cards: patchListings.slice(0, 4).map(listingCard),
};

const apparelCategories = apparelListings
  .filter(({ slug }) => slug !== "jackets")
  .map(({ slug, name, image, referenceImages }) => {
    const href = `/products/${slug}`;
    const photos = [image, ...(referenceImages ?? [])].filter((photo) => photo !== undefined);

    return {
      id: slug,
      title: name,
      href,
      cards: photos.slice(0, 4).map((photo, index) => ({
        href: `${href}#product-photo-${index + 1}`,
        name: photo.alt,
        image: photo,
      })),
    };
  });

const categoryLinks = [patchCategory, { id: "jackets", title: "Custom Jackets" }, ...apparelCategories];

function CatalogRow({ id, title, href, cards }: typeof patchCategory) {
  return (
    <section className="catalog-section" id={id} aria-labelledby={`${id}-title`}>
      <Reveal as="h2" id={`${id}-title`}>{title}</Reveal>
      <ListingGrid cards={cards} />
      <Link className="button catalog-more" href={href} aria-label={`See more ${title.toLowerCase()}`}>
        See more <Icon name="arrow-right" />
      </Link>
    </section>
  );
}

export function CatalogRows({ showNavigation = false }: { showNavigation?: boolean }) {
  return (
    <>
      {showNavigation && (
        <nav className="catalog-section-links" aria-label="Product categories">
          {categoryLinks.map(({ id, title }) => (
            <a className="catalog-link" href={`#${id}`} key={id}>{title}</a>
          ))}
        </nav>
      )}
      <CatalogRow {...patchCategory} />
      <JacketCollection />
      {apparelCategories.map((category) => <CatalogRow key={category.id} {...category} />)}
    </>
  );
}
