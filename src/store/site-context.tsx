import { queryOptions } from "@tanstack/react-query";
import { createContext, useContext, type ReactNode } from "react";
import { getSiteData } from "@/lib/site.functions";
import type { SiteData } from "./site-types";

export const siteQueryOptions = queryOptions({
  queryKey: ["site"],
  queryFn: () => getSiteData(),
  staleTime: 60_000,
});

const SiteContext = createContext<SiteData | null>(null);

export function SiteProvider({ site, children }: { site: SiteData; children: ReactNode }) {
  return <SiteContext.Provider value={site}>{children}</SiteContext.Provider>;
}

export function useSite(): SiteData {
  const site = useContext(SiteContext);
  if (!site) throw new Error("useSite must be used inside the site layout.");
  return site;
}
