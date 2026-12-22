import { writeFileSync } from "node:fs";
import { portfolioSchema } from "../src/content/model.ts";
import { caseStudies } from "../src/content/details.ts";
import {
  site,
  education,
  experience,
  earlierRoles,
  projects,
  services,
  skills,
} from "../src/content/site.ts";

// Sanity requires stable keys and schema types for object entries in arrays.
const itemTypes = {
  experience: "experienceItem",
  earlierRoles: "earlierRole",
  projects: "projectItem",
  skills: "skillGroup",
  services: "service",
  studies: "caseStudy",
  metrics: "metric",
  decisions: "decision",
  nodes: "stage",
};
const data = {
  _id: "drafts.portfolio",
  _type: "portfolio",
  site,
  education,
  experience,
  earlierRoles,
  projects,
  services,
  skills,
  studies: Object.entries(caseStudies).map(([key, study]) => ({ key, ...study })),
};
const document = JSON.stringify(data, (name, value) => {
  if (!Array.isArray(value) || !Object.hasOwn(itemTypes, name)) return value;
  return value.map((item, index) => ({
    _type: itemTypes[name],
    _key: String(item.id ?? item.slug ?? item.key ?? index),
    ...item,
  }));
});
portfolioSchema.parse(JSON.parse(document));
writeFileSync(new URL("../studio/portfolio.ndjson", import.meta.url), document + "\n");
console.log("Created studio/portfolio.ndjson locally. No data was uploaded.");
