import { createFileRoute } from "@tanstack/react-router";

// Contact form endpoint. Public by design: it only accepts a message and emails it to the
// support mailbox; it never returns stored or private data.
export const Route = createFileRoute("/api/contact")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleContactRequest } = await import("../../lib/contact-request.server");
        return handleContactRequest(request);
      },
    },
  },
});
