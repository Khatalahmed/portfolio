import type { MetadataRoute } from "next";
import { experience, projects } from "@/content/site";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://portfolio-khatalahmed.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/",
    ...experience.map((item) => "/experience/" + item.id),
    ...projects.map((project) => "/projects/" + project.slug),
  ].map((path) => ({ url: new URL(path, siteUrl).href }));
}
