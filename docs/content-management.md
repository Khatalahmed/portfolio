# Editing the portfolio

## Choose the source

For a repository change, edit [site.ts](../src/content/site.ts) and [details.ts](../src/content/details.ts) together. For a CMS change, use the [Studio guide](../studio/README.md) and edit the Portfolio draft. A valid published Sanity document takes precedence over local entries. Publishing it replaces the full snapshot used by the site.

Keep the bundled fallback in sync with reviewed publications. Publishing in Studio does not change the repository. For local verification of bundled content, run with `SANITY_PROJECT_ID` unset. The browser tests use the repository's content as their reference.

## Add a project

1. Add an entry to `projects` in the intended display order. Use an existing entry with the same `featured` value as a template. The homepage renders featured entries first.
2. Choose a stable `slug` such as `local-rag`. Use lowercase letters and numbers separated by single hyphens. Project slugs and experience IDs share one key space.
3. Fill in `title`, `blurb`, `proves`, `featured`, a nonempty `stack` and `metrics`. Each metric needs a distinct label and a display string. Use an empty array when there are no metrics.
4. Set `repoName` to the repository name and `repo` to `https://github.com/Khatalahmed/<repoName>`. Optional fields include `liveUrl` (HTTPS) and `image`. Only the ACME comparison uses `demo: "acme-rag"`.
5. Mark private repositories with `isPrivate: true`. The existing compact card always renders its source link. Use the featured layout for private projects and check the rendered links. Repository names and published project descriptions are public.
6. Add a matching study for every featured project. Compact projects can have a study too. Check the card, command palette, `/projects/<slug>` and return link.

## Add experience

For work with a detail page, add an `experience` entry with a unique `id`, employer (`company`), role (`title`), `period`, `project`, `kicker`, `summary`, at least one highlight, a nonempty stack, metrics and an image. Add a study under the same ID. Verify `/experience/<id>` and the return link to `/#work`.

For a short listing without a page, add only `company`, `title` and `period` to `earlierRoles`. Avoid renaming existing route keys because old links depend on them.

## Link a case study

Use the slug or ID as the property name in `caseStudies`, or as the study's `key` in Studio. For example, `caseStudies["pattern-discovery"]` belongs to [the Pattern Discovery page](https://portfolio-khatalahmed.vercel.app/experience/pattern-discovery).

- Supply a problem, at least one approach step and at least one decision with a title and body. Omit an absent tradeoff.
- For an optional architecture diagram, add a caption and one or more nodes. Each needs a unique ID within the diagram, label, detail and kind. Supported kinds are `input`, `process`, `store`, `guard` and `output`.
- Remote images must start with `https://res.cloudinary.com/bhoiaxss/`. Check both [the schema](../src/content/model.ts) and [Next image configuration](../next.config.ts) before changing hosts.

## Verify before publishing

Run the [project checks](../README.md#check-a-change). Inspect the new URL in the sitemap and verify the rendered page on mobile and desktop. A missing study, duplicate key or invalid image can cause the entire CMS publication to fall back to local content.

If you need a draft export, `npm run cms:seed` validates the bundled data and overwrites the ignored `studio/portfolio.ndjson` file. It neither uploads nor publishes the draft. Review the existing Studio draft before importing any export. If optional Azure AI Search is enabled, follow the [index refresh instructions](ai.md) after reconciling changes.
