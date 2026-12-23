import type { Portfolio } from "../../content/model";

export function publicFacts(p: Portfolio) {
  const { site, education: e } = p;
  const facts: { title: string; path: string; text: string }[] = [];
  function add(title: string, path: string, ...lines: string[]) {
    for (const text of lines) if (text.trim()) facts.push({ title, path, text });
  }
  add(
    site.name,
    "/#top",
    site.role + " · " + site.location,
    site.tagline,
    site.subline,
    site.availabilityLabel,
  );
  add(
    "Education",
    "/#education",
    [e.degree, e.field, e.college, e.university, e.location].join(", "),
    e.note,
  );
  for (const skill of p.skills) add(skill.group, "/#stack", skill.items.join(", "));
  for (const service of p.services) add(service.title, "/#services", service.description);
  for (const job of p.earlierRoles)
    add(job.company, "/#work", job.title + " · " + job.period);
  for (const item of [...p.projects, ...p.experience]) {
    const key = "slug" in item ? item.slug : item.id;
    const title = "slug" in item ? item.title : item.project;
    const path = ("slug" in item ? "/projects/" : "/experience/") + key;
    const study = p.studies.find((s) => s.key === key);
    const overview =
      "slug" in item
        ? [item.blurb, item.proves]
        : [
            [item.title, item.company, item.period].join(", "),
            item.summary,
            ...item.highlights,
          ];
    add(
      title,
      path,
      ...overview,
      item.stack.join(", "),
      ...item.metrics.map((m) => m.label + ": " + m.value),
    );
    if (study)
      add(
        title,
        path,
        study.problem,
        ...study.approach,
        ...study.decisions.map((d) => d.title + ": " + d.body),
        ...(study.tradeoff ? [study.tradeoff.body] : []),
        ...(study.architecture?.nodes.map((n) => n.label + ": " + n.detail) ?? []),
      );
  }
  return facts;
}

export type Fact = ReturnType<typeof publicFacts>[number];

export function rank(facts: Fact[], question: string, paths: string[]) {
  const terms = new Set(
    question
      .toLowerCase()
      .match(/[a-z0-9+#]+/g)
      ?.filter(
        (t) =>
          t.length > 1 &&
          !/^(the|what|who|how|does|and|where|about|did|his|her|are|for|with|you|is|of|in|to|was|were)$/.test(
            t,
          ),
      ),
  );
  if (terms.has("degree") || terms.has("college")) terms.add("education");
  const score = (s: string) =>
    [...new Set(s.toLowerCase().match(/[a-z0-9+#]+/g))].filter((t) => terms.has(t))
      .length;
  const best = facts
    .map((f) => ({
      f,
      score: score(f.title) * 2 + score(f.text) + Number(paths.includes(f.path)),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 20)
    .map(({ f }) => f);
  const covered = new Set(best.map((f) => f.path));
  for (const f of facts)
    if (!covered.has(f.path)) {
      best.push(f);
      covered.add(f.path);
    }
  return best;
}

export function citations(facts: Fact[], indices: number[]) {
  const sources = [...new Set(indices)]
    .slice(0, 3)
    .map((i) => facts[i])
    .filter(Boolean);
  return {
    answer: sources.length
      ? sources.map((s) => s.title + ": " + s.text).join("\n")
      : "I couldn't find that in the portfolio.",
    sources: sources.map(({ path, title }) => ({ path, title })),
  };
}
