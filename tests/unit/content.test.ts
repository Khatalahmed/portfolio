import { expect, test } from "vitest";
import { z } from "zod";
import { caseStudies } from "../../src/content/details";
import {
  education,
  experience,
  projects,
  services,
  site,
  skills,
} from "../../src/content/site";

const text = z.string().trim().min(1);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const image = z
  .url({ protocol: /^https$/, hostname: /^res\.cloudinary\.com$/ })
  .refine(
    (url) => new URL(url).pathname.startsWith("/bhoiaxss/"),
    "Check next.config.ts image allowlist",
  );
const work = z.object({
  stack: z.array(text).min(1),
  metrics: z.array(z.object({ label: text, value: text })),
});

test("the portfolio supplies valid contact details, card data and image sources", () => {
  z.object({
    name: text,
    role: text,
    email: z.email(),
    socials: z.record(text, z.httpUrl()),
  }).parse(site);
  z.array(
    work.extend({
      id: slug,
      project: text,
      summary: text,
      image,
    }),
  )
    .min(1)
    .parse(experience);
  z.array(
    work.extend({
      slug,
      title: text,
      blurb: text,
      repoName: text,
      repo: z.httpUrl(),
      liveUrl: z.httpUrl().optional(),
      image: image.optional(),
    }),
  )
    .min(1)
    .parse(projects);
  z.array(z.object({ title: text, description: text, image })).parse(services);
  z.array(z.object({ group: text, items: z.array(text).min(1), image })).parse(skills);
  image.parse(education.image);
});

test("case study keys are unique across both route families and resolve to real pages", () => {
  const keys = [...experience.map((e) => e.id), ...projects.map((p) => p.slug)];
  expect(new Set(keys).size).toBe(keys.length);
  for (const key of Object.keys(caseStudies)) expect(keys).toContain(key);
  for (const { id } of experience) expect(caseStudies).toHaveProperty(id);
  for (const project of projects) {
    if (project.featured) expect(caseStudies).toHaveProperty(project.slug);
    expect(new URL(project.repo).pathname.split("/").pop()).toBe(project.repoName);
  }
});

test("case studies have readable sections and distinct diagram stages", () => {
  z.record(
    slug,
    z.object({
      problem: text,
      approach: z.array(text).min(1),
      decisions: z.array(z.object({ title: text, body: text })).min(1),
      architecture: z
        .object({
          caption: text,
          nodes: z
            .array(z.object({ id: text, label: text, detail: text }))
            .min(1)
            .refine(
              (nodes) => new Set(nodes.map((node) => node.id)).size === nodes.length,
              "Duplicate stage ID",
            ),
        })
        .optional(),
    }),
  ).parse(caseStudies);
});
