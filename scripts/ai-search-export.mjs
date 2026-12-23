import { publicFacts } from "../src/lib/ai/portfolio.ts";
import * as content from "../src/content/site.ts";
import { caseStudies } from "../src/content/details.ts";
const localPortfolio = {
  ...content,
  studies: Object.entries(caseStudies).map(([key, study]) => ({ key, ...study })),
};
const pages = new Map();
for (const { path, title, text } of publicFacts(localPortfolio)) {
  if (!pages.has(path))
    pages.set(path, { id: Buffer.from(path).toString("base64url"), path, content: "" });
  pages.get(path).content += title + " " + text + "\n";
}
console.log(JSON.stringify({ value: [...pages.values()] }));
