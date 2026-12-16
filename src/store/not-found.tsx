import { AppLink } from "./link";

export function StoreNotFound() {
  return (
    <main className="policy-page section-container">
      <h1>404</h1>
      <p>This page could not be found.</p>
      <section>
        <AppLink className="catalog-link" href="/">Back to Pachivo</AppLink>
      </section>
    </main>
  );
}
