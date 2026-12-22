const required = (rule) => rule.required();
const field = (name, type = "string", options = {}) => ({
  name,
  type,
  validation: required,
  ...options,
});
const optional = (name, type = "string") => ({ name, type });
const list = (name, type, min = 1) => ({
  name,
  type: "array",
  of: [{ type }],
  validation: (rule) => (min ? rule.required().min(min) : rule.optional()),
});
const object = (name, fields) => field(name, "object", { fields });
const item = (name, fields, title) => ({
  name,
  type: "object",
  fields,
  preview: { select: { title } },
});

const role = [field("company"), field("title"), field("period")];
const facts = [list("stack", "string"), list("metrics", "metric", 0)];
const decision = [field("title"), field("body", "text")];
const route = (name) =>
  field(name, "string", {
    validation: (rule) => rule.required().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    description: "Used in the public URL and as the case study key.",
  });

export const types = [
  item("metric", [field("label"), field("value")], "label"),
  item("earlierRole", role, "company"),
  item(
    "experienceItem",
    [
      route("id"),
      ...role,
      field("project"),
      field("kicker"),
      field("summary", "text"),
      list("highlights", "text"),
      ...facts,
      field("image", "url"),
    ],
    "project",
  ),
  item(
    "projectItem",
    [
      route("slug"),
      field("title"),
      field("repoName"),
      field("repo", "url"),
      optional("isPrivate", "boolean"),
      field("featured", "boolean"),
      field("blurb", "text"),
      optional("proves", "text"),
      ...facts,
      optional("image", "url"),
      optional("liveUrl", "url"),
      { name: "demo", type: "string", options: { list: ["acme-rag"] } },
    ],
    "title",
  ),
  item(
    "skillGroup",
    [field("group"), list("items", "string"), field("image", "url")],
    "group",
  ),
  item(
    "service",
    [field("title"), field("description", "text"), field("image", "url")],
    "title",
  ),
  item("decision", decision, "title"),
  item(
    "stage",
    [
      field("id"),
      field("label"),
      field("detail", "text"),
      field("kind", "string", {
        options: { list: ["input", "process", "store", "guard", "output"] },
      }),
    ],
    "label",
  ),
  item(
    "caseStudy",
    [
      route("key"),
      field("problem", "text"),
      list("approach", "text"),
      list("decisions", "decision"),
      { name: "tradeoff", type: "object", fields: decision },
      {
        name: "architecture",
        type: "object",
        fields: [field("caption", "text"), list("nodes", "stage")],
      },
    ],
    "key",
  ),
  {
    type: "document",
    name: "portfolio",
    title: "Portfolio",
    preview: { select: { title: "site.name" } },
    fields: [
      object("site", [
        field("name"),
        field("role"),
        field("tagline", "text"),
        field("subline", "text"),
        field("location"),
        field("email", "email"),
        field("headshotUrl"),
        field("available", "boolean"),
        field("availabilityLabel"),
        object("socials", [field("github", "url"), field("linkedin", "url")]),
      ]),
      object("education", [
        field("degree"),
        field("field"),
        field("college"),
        field("university"),
        field("location"),
        field("note", "text"),
        field("image", "url"),
      ]),
      list("experience", "experienceItem"),
      list("earlierRoles", "earlierRole", 0),
      list("projects", "projectItem"),
      list("services", "service"),
      list("skills", "skillGroup"),
      list("studies", "caseStudy"),
    ],
  },
];
