// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { handleQuoteRequest } from "@/lib/quote-request.server";

const png = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 0]);

function quoteForm(overrides: Record<string, string> = {}, files: File[] = []) {
  const form = new FormData();
  const fields = { name: "Test Buyer", business: "", email: "buyer@example.com", patchType: "Woven Patches", quantity: "50", details: "", ...overrides };
  for (const [key, value] of Object.entries(fields)) form.set(key, value);
  for (const file of files) form.append("artwork", file);
  return new Request("http://localhost/api/quotes", { method: "POST", body: form });
}

async function result(request: Request) {
  const response = await handleQuoteRequest(request);
  return { status: response.status, body: (await response.json()) as { error?: string; ok?: boolean } };
}

describe("quote request rules", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("rejects orders under the 30 piece minimum", async () => {
    expect(await result(quoteForm({ quantity: "29" }))).toEqual({ status: 400, body: { error: "The minimum order is 30 pieces." } });
  });

  it("uses the minimum order the admin set instead of the default", async () => {
    const response = await handleQuoteRequest(quoteForm({ quantity: "40" }), { minimumOrder: 50 });
    expect({ status: response.status, body: await response.json() }).toEqual({ status: 400, body: { error: "The minimum order is 50 pieces." } });
  });

  it("rejects more than 3 design files", async () => {
    const files = [1, 2, 3, 4].map((n) => new File([png], `design-${n}.png`));
    expect(await result(quoteForm({}, files))).toEqual({ status: 400, body: { error: "Attach up to 3 design files." } });
  });

  it("rejects design files over 3 MB in total", async () => {
    const big = new File([new Uint8Array(3 * 1024 * 1024 + 1)], "design.png");
    expect(await result(quoteForm({}, [big]))).toEqual({ status: 413, body: { error: "Design files must total 3 MB or less." } });
  });

  it("rejects file types other than PNG, JPG, WebP or PDF", async () => {
    const file = new File(["hello"], "design.gif");
    expect(await result(quoteForm({}, [file]))).toEqual({ status: 400, body: { error: "Choose PNG, JPG, WebP or PDF design files." } });
  });

  it("rejects a file whose contents do not match its extension", async () => {
    const file = new File(["not a png"], "design.png");
    expect((await result(quoteForm({}, [file]))).status).toBe(400);
  });

  it("rejects an invalid email address", async () => {
    expect((await result(quoteForm({ email: "not-an-email" }))).status).toBe(400);
  });

  it("reports the email service as unavailable when the mailbox password is not set", async () => {
    vi.stubEnv("SMTP_PASSWORD", "");
    const valid = new File([png], "design.png");
    expect(await result(quoteForm({}, [valid]))).toEqual({ status: 503, body: { error: "Quote email is unavailable." } });
  });
});
