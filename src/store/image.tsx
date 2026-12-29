import type { ComponentProps } from "react";

// Site images come from /public (`/images/...`) or from photos uploaded in the admin panel.
export function Image({ loading = "lazy", alt, ...props }: ComponentProps<"img"> & { alt: string }) {
  return <img alt={alt} loading={loading} decoding="async" {...props} />;
}
