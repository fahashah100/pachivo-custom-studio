import { createFileRoute, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { PageHero, PolicyLinks } from "../store/layout";
import { AppLink as Link } from "../store/link";
import { StoreNotFound } from "../store/not-found";
import { pageMeta } from "../store/seo";
import { siteQueryOptions, useSite } from "../store/site-context";
import { policies } from "../store/site-types";

export const Route = createFileRoute("/policies/$policy")({
  loader: async ({ params, context }) => {
    const match = policies.find(({ slug }) => slug === params.policy);
    if (!match) throw notFound();
    const site = await context.queryClient.fetchQuery(siteQueryOptions);
    return { ...match, ...site.policies[match.slug] };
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
    <main id="main" className="policy-page section-container">
      <h1>This page didn’t load</h1>
      <Link className="catalog-link" href="/">Back to Pachivo</Link>
    </main>
  );
}

function PolicyPage() {
  const { slug, title, intro, sections } = Route.useLoaderData();
  const { contact } = useSite();

  return (
    <main id="main">
      <PageHero eyebrow="Policies" title={title} intro={intro} />
      <div className="policy-page section-container">
        <PolicyLinks current={slug} />
        {sections.map(({ heading, body }) => (
          <section key={heading}>
            <h2>{heading}</h2>
            <p>{body}</p>
          </section>
        ))}
        {contact.email && (
          <section>
            <h2>Contact Pachivo</h2>
            <a href={`mailto:${contact.email}`}>{contact.email}</a>
          </section>
        )}
      </div>
    </main>
  );
}
