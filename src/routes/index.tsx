import { createFileRoute } from "@tanstack/react-router";
import { Home } from "../store/home";
import { pageMeta } from "../store/seo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: pageMeta(
      "PACHIVO | Custom Patches & Jackets",
      "Shop custom jackets and embroidered, woven, PVC, leather and chenille patches for teams, brands and businesses.",
    ),
    links: [{ rel: "preload", as: "image", href: "/images/portfolio/flag-embroidery-in-production.webp", fetchPriority: "high" }],
  }),
  component: Home,
});
