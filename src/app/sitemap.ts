import type { MetadataRoute } from "next";
import { getPortfolio } from "@/content/portfolio";
import { siteUrl } from "@/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { experience, projects } = await getPortfolio();
  return [
    "/",
    ...experience.map((e) => "/experience/" + e.id),
    ...projects.map((p) => "/projects/" + p.slug),
  ].map((path) => ({ url: new URL(path, siteUrl).href }));
}
