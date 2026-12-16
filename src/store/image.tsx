import type { ComponentProps } from "react";

// Stands in for the original site's image component: same markup, served straight from /public.
export function Image({
  loading = "lazy",
  unoptimized: _unoptimized,
  sizes: _sizes,
  alt,
  ...props
}: ComponentProps<"img"> & { alt: string; unoptimized?: boolean }) {
  return <img alt={alt} loading={loading} decoding="async" {...props} />;
}
