import { createFileRoute } from "@tanstack/react-router";

// Quote form endpoint. Public by design: it only accepts a quote request and emails it to the
// support mailbox; it never returns stored or private data.
export const Route = createFileRoute("/api/quotes")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const [{ handleQuoteRequest }, { fetchMinimumOrder }] = await Promise.all([
          import("../../lib/quote-request.server"),
          import("../../lib/site.server"),
        ]);
        return handleQuoteRequest(request, { minimumOrder: await fetchMinimumOrder() });
      },
    },
  },
});
