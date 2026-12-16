import { createFileRoute, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { AppLink as Link } from "../store/link";
import { StoreNotFound } from "../store/not-found";
import { copy } from "../store/policies/copy";
import { policies, PolicyLinks } from "../store/policies/links";
import { pageMeta } from "../store/seo";

export const Route = createFileRoute("/policies/$policy")({
  loader: ({ params }) => {
    const match = policies.find(({ slug }) => slug === params.policy);
    if (!match) throw notFound();
    return { ...match, ...copy[match.slug] };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? pageMeta(`${loaderData.title} | PACHIVO`, loaderData.intro)
      : [{ title: "PACHIVO" }, { name: "robots", content: "noindex" }],
  }),
  component: PolicyPage,
  notFoundComponent: StoreNotFound,
  errorComponent: PolicyError,
});

function PolicyError({ error }: ErrorComponentProps) {
  console.error(error);
  return (
    <main className="policy-page section-container">
      <h1>This page didn’t load</h1>
      <Link className="catalog-link" href="/">Back to Pachivo</Link>
    </main>
  );
}

function PolicyPage() {
  const { slug, title, intro, sections } = Route.useLoaderData();
  const mainId = `policy-${slug}-main`;

  return (
    <>
      <a className="skip-link" href={`#${mainId}`}>Skip to content</a>
      <header className="site-header catalog-header">
        <Link className="policy-brand" href="/">PACHIVO</Link>
        <Link className="catalog-link" href="/products">Catalog</Link>
      </header>
      <main id={mainId} className="policy-page section-container">
        <h1>{title}</h1>
        <p>{intro}</p>
        {sections.map(([heading, body]) => (
          <section key={heading}>
            <h2>{heading}</h2>
            <p>{body}</p>
          </section>
        ))}
        <section>
          <h2>Contact Pachivo</h2>
          <a href="mailto:support@pachivo.co">support@pachivo.co</a>
        </section>
      </main>
      <footer className="catalog-footer">
        <div className="section-container"><PolicyLinks current={slug} /></div>
      </footer>
    </>
  );
}
