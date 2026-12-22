import { cache } from "react";
import { caseStudies } from "./details";
import { portfolioSchema, type Portfolio } from "./model";
import {
  site,
  education,
  experience,
  earlierRoles,
  projects,
  services,
  skills,
} from "./site";

export const localPortfolio: Portfolio = {
  site,
  education,
  experience,
  earlierRoles,
  projects,
  services,
  skills,
  studies: Object.entries(caseStudies).map(([key, study]) => ({ key, ...study })),
};

// Only the server reads Sanity. A publication is accepted as one complete snapshot.
export const getPortfolio = cache(async (): Promise<Portfolio> => {
  const project = process.env.SANITY_PROJECT_ID;
  if (!project) return localPortfolio;
  const dataset = process.env.SANITY_DATASET || "production";
  if (!/^[a-z0-9-]+$/.test(project) || !/^[a-z0-9_-]+$/.test(dataset)) {
    console.warn("Invalid Sanity configuration. Using local portfolio.");
    return localPortfolio;
  }

  const url = new URL(
    `https://${project}.api.sanity.io/v2025-02-19/data/query/${dataset}`,
  );
  url.searchParams.set("query", '*[_type == "portfolio" && _id == "portfolio"][0]');
  url.searchParams.set("perspective", "published");
  const token = process.env.SANITY_READ_TOKEN;
  try {
    const response = await fetch(url, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(4000),
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!response.ok) throw new Error("Sanity request failed");
    const { result } = await response.json();
    // An unpublished singleton is expected while the first draft is being edited.
    if (!result) return localPortfolio;
    if (result._id !== "portfolio" || result._type !== "portfolio") {
      throw new Error("Unexpected Sanity document");
    }
    const parsed = portfolioSchema.safeParse(result);
    if (parsed.success) return parsed.data;
    console.warn(
      "Invalid Sanity portfolio field:",
      parsed.error.issues[0]?.path.join("."),
    );
  } catch {
    console.warn("Sanity unavailable. Using local portfolio.");
  }
  return localPortfolio;
});
