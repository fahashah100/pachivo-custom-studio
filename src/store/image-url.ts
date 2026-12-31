// Lovable asset paths are served by Lovable, not by an external web host.
// Keep their permanent project origin when the storefront is exported elsewhere.
const assetOrigin = "https://project--e75f1f0c-1c13-4cac-9ea5-9d9706889794.lovable.app";

export function resolveImageUrl(src: string | undefined): string | undefined {
  return src?.startsWith("/__l5e/assets-v1/") ? `${assetOrigin}${src}` : src;
}