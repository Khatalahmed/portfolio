import { z } from "zod";

const text = z.string().trim().min(1);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const https = z.url({ protocol: /^https$/ });
const image = https.refine((url) =>
  url.startsWith("https://res.cloudinary.com/bhoiaxss/"),
);
const decision = z.object({ title: text, body: text });
const study = z.object({
  key: slug,
  problem: text,
  approach: z.array(text).min(1),
  decisions: z.array(decision).min(1),
  tradeoff: decision.optional(),
  architecture: z
    .object({
      caption: text,
      nodes: z
        .array(
          z.object({
            id: text,
            label: text,
            detail: text,
            kind: z.enum(["input", "process", "store", "guard", "output"]),
          }),
        )
        .min(1)
        .refine((nodes) => new Set(nodes.map((n) => n.id)).size === nodes.length),
    })
    .optional(),
});

const role = z.object({ title: text, company: text, period: text });
const work = {
  stack: z.array(text).min(1),
  metrics: z.array(z.object({ label: text, value: text })).default([]),
};
export const portfolioSchema = z
  .object({
    site: z.object({
      name: text,
      role: text,
      tagline: text,
      subline: text,
      location: text,
      email: z.email(),
      socials: z.object({ github: https, linkedin: https }),
      available: z.boolean(),
      availabilityLabel: text,
      headshotUrl: z.union([image, z.string().regex(/^\/[\w/-]+\.(?:jpg|webp|png)$/)]),
    }),
    education: z.object({
      degree: text,
      field: text,
      college: text,
      university: text,
      location: text,
      note: text,
      image,
    }),
    experience: z
      .array(
        role.extend({
          ...work,
          id: slug,
          project: text,
          kicker: text,
          summary: text,
          highlights: z.array(text).min(1),
          image,
        }),
      )
      .min(1),
    earlierRoles: z.array(role).default([]),
    projects: z
      .array(
        z
          .object({
            ...work,
            slug,
            title: text,
            repoName: z.string().regex(/^[\w.-]+$/),
            blurb: text,
            proves: z.string().default(""),
            featured: z.boolean(),
            repo: https,
            demo: z.literal("acme-rag").optional(),
            liveUrl: https.optional(),
            image: image.optional(),
            isPrivate: z.boolean().optional(),
          })
          .refine((p) => p.repo === "https://github.com/Khatalahmed/" + p.repoName),
      )
      .min(1),
    services: z.array(z.object({ title: text, description: text, image })).min(1),
    skills: z.array(z.object({ group: text, items: z.array(text).min(1), image })).min(1),
    studies: z.array(study),
  })
  .refine(({ projects, experience, studies }) => {
    const keys = [...projects.map((p) => p.slug), ...experience.map((e) => e.id)];
    const linked = new Set(studies.map((s) => s.key));
    return (
      new Set(keys).size === keys.length &&
      linked.size === studies.length &&
      studies.every((s) => keys.includes(s.key)) &&
      experience.every((e) => linked.has(e.id)) &&
      projects.every((p) => !p.featured || linked.has(p.slug))
    );
  }, "Check for duplicate routes, missing case studies or unknown study keys");

export type Portfolio = z.output<typeof portfolioSchema>;
export type Profile = Portfolio["site"];
