// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { handleContactRequest } from "@/lib/contact-request.server";

function contact(fields: Record<string, unknown>) {
  return new Request("http://localhost/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Test Buyer", email: "buyer@example.com", phone: "", message: "Hello", ...fields }),
  });
}

async function result(request: Request) {
  const response = await handleContactRequest(request);
  return { status: response.status, body: (await response.json()) as { error?: string; ok?: boolean } };
}

const invalid = { status: 400, body: { error: "Enter your name, a valid email address and a message, then try again." } };

describe("contact form rules", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("requires a name", async () => {
    expect(await result(contact({ name: "  " }))).toEqual(invalid);
  });

  it("requires a valid email address", async () => {
    expect(await result(contact({ email: "not-an-email" }))).toEqual(invalid);
  });

  it("requires a message", async () => {
    expect(await result(contact({ message: "" }))).toEqual(invalid);
  });

  it("accepts a message without a phone number, then reports that email is not set up", async () => {
    vi.stubEnv("SMTP_PASSWORD", "");
    expect(await result(contact({}))).toEqual({ status: 503, body: { error: "Contact email is unavailable." } });
  });
});
