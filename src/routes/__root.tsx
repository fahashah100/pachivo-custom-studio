import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { StoreMotion } from "../store/motion-effects";
import { StoreNotFound } from "../store/not-found";
import { pageMeta } from "../store/seo";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return <StoreNotFound />;
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <main className="policy-page section-container">
      <h1>This page didn’t load</h1>
      <p>Something went wrong on our end. You can try again or head back home.</p>
      <section>
        <button
          className="button"
          onClick={() => {
            router.invalidate();
            reset();
          }}
        >
          Try again
        </button>
      </section>
      <section>
        <a className="catalog-link" href="/">Back to Pachivo</a>
      </section>
    </main>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Each content route sets its own head(). Never add og:image or twitter:image here.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      ...pageMeta(
        "PACHIVO | Custom Patches & Jackets",
        "Shop custom jackets and embroidered, woven, PVC, leather and chenille patches for teams, brands and businesses.",
      ),
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.ico", sizes: "256x256", type: "image/x-icon" },
      { rel: "icon", href: "/icon1.png", sizes: "64x64", type: "image/png" },
      { rel: "apple-touch-icon", href: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <StoreMotion>
        <Outlet />
      </StoreMotion>
    </QueryClientProvider>
  );
}
