import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

type AppLinkProps = {
  href: string;
  children?: ReactNode;
  className?: string | undefined;
  onClick?: (() => void) | undefined;
  "aria-label"?: string | undefined;
  "aria-current"?: "page" | undefined;
};

// Takes the site's plain paths ("/products/woven-patches#product-photo-2") and renders the matching in-app link.
export function AppLink({ href, children, ...rest }: AppLinkProps) {
  const [path = "/", hash] = href.split("#");
  const props = { ...rest, ...(hash ? { hash } : {}), activeProps: { className: "is-active" }, activeOptions: { exact: path === "/", includeHash: false } };

  if (path === "/") return <Link to="/" {...props}>{children}</Link>;
  if (path === "/products") return <Link to="/products" {...props}>{children}</Link>;
  if (path === "/products/patches") return <Link to="/products/patches" {...props}>{children}</Link>;
  if (path === "/portfolio") return <Link to="/portfolio" {...props}>{children}</Link>;
  if (path === "/about") return <Link to="/about" {...props}>{children}</Link>;
  if (path === "/contact") return <Link to="/contact" {...props}>{children}</Link>;

  const slug = /^\/products\/([^/]+)$/.exec(path)?.[1];
  if (slug) return <Link to="/products/$slug" params={{ slug }} {...props}>{children}</Link>;

  const policy = /^\/policies\/([^/]+)$/.exec(path)?.[1];
  if (policy) return <Link to="/policies/$policy" params={{ policy }} {...props}>{children}</Link>;

  return <a href={href} {...rest}>{children}</a>;
}
