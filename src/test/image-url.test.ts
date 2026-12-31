import { describe, expect, it } from "vitest";
import { resolveImageUrl } from "@/store/image-url";

describe("Images on external hosts", () => {
  it("loads Lovable assets from their permanent project origin, not Hostinger", () => {
    expect(resolveImageUrl("/__l5e/assets-v1/photo-id/patch.webp")).toBe(
      "https://project--e75f1f0c-1c13-4cac-9ea5-9d9706889794.lovable.app/__l5e/assets-v1/photo-id/patch.webp",
    );
  });

  it.each(["/images/catalog/embroidery.webp", "/api/public/media/portfolio/photo.webp", "https://example.com/photo.webp", undefined])(
    "preserves other image addresses: %s", (src) => {
      expect(resolveImageUrl(src)).toBe(src);
    },
  );
});