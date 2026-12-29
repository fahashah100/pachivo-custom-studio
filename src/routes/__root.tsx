import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  useLocation,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { supabase } from "../integrations/supabase/client";
import { SiteFooter, SiteHeader } from "../store/layout";
import { StoreNotFound } from "../store/not-found";
import { QuoteProvider } from "../store/quote-dialog";
import { pageMeta } from "../store/seo";
import { SiteProvider, siteQueryOptions } from "../store/site-context";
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
    <main id="main" className="policy-page section-container">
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
  // Site content (contact details, texts, products) for the header, footer and every page.
  loader: ({ context }) => context.queryClient.fetchQuery(siteQueryOptions),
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
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&display=swap" },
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

// Admin and sign-in screens have their own frame; every other page gets the store header and footer.
const barePaths = ["/admin", "/auth", "/reset-password"];

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const site = Route.useLoaderData();
  const router = useRouter();
  const pathname = useLocation({ select: (location) => location.pathname });
  const bare = barePaths.some((path) => pathname === path || pathname.startsWith(`${path}/`));

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      void router.invalidate();
    });
    return () => data.subscription.unsubscribe();
  }, [router]);

  return (
    <QueryClientProvider client={queryClient}>
      <SiteProvider site={site}>
        {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
        {bare ? <Outlet /> : (
          <QuoteProvider>
            <SiteHeader />
            <Outlet />
            <SiteFooter />
          </QuoteProvider>
        )}
      </SiteProvider>
    </QueryClientProvider>
  );
}
