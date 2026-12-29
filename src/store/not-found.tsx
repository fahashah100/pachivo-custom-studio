import { AppLink } from "./link";

export function StoreNotFound() {
  return (
    <main id="main" className="policy-page section-container">
      <p className="eyebrow">404</p>
      <h1>This page could not be found.</h1>
      <p>The page may have moved, or the link may be out of date.</p>
      <section className="not-found-links">
        <AppLink className="button" href="/">Back to home</AppLink>
        <AppLink className="button button--ghost" href="/products">Browse products</AppLink>
      </section>
    </main>
  );
}
