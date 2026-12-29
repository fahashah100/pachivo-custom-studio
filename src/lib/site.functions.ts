import { createServerFn } from "@tanstack/react-start";
import { fetchSiteData } from "./site.server";

export const getSiteData = createServerFn({ method: "GET" }).handler(() => fetchSiteData());
