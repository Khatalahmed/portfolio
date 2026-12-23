# Architecture and component responsibilities

## How a page gets its content

1. The server calls [getPortfolio](../src/content/portfolio.ts). React shares its result within a render. With no Sanity project configured, it combines [site data](../src/content/site.ts) with [case studies](../src/content/details.ts).
2. With Sanity configured, the server requests the published `portfolio` singleton. The fetch has a four-second timeout and a 300-second revalidation interval. [The Zod schema](../src/content/model.ts) checks the entire document, including cross-references. An absent, invalid or unreachable publication selects the complete bundled snapshot. The two sources never merge field by field.
3. [The homepage](../src/app/page.tsx) splits featured and compact projects, joins work entries to studies, and requests public repository statistics. Section headings and introductory copy also live in the page component.
4. [GitHub helpers](../src/lib/github.ts) skip private repositories, deduplicate names, validate responses and request hourly revalidation. A failed or timed-out request omits that repository's statistics. [Relative dates](../src/lib/relative-time.ts) are formatted separately.

## Route ownership

| Location | Responsibility |
| --- | --- |
| `src/app/layout.tsx` | Global styles, fonts, metadata, Google verification and production analytics |
| `src/app/projects/[slug]/page.tsx` | Project details, optional studies, repository statistics and source links |
| `src/app/experience/[id]/page.tsx` | Work details and the study matching the experience ID |
| `src/app/sitemap.ts`, `robots.ts`, `opengraph-image.tsx` | Discovery URLs and the generated social image |
| `src/app/api/contact/route.ts` | Origin and input checks, Redis limits, Turnstile verification and Resend delivery |
| `src/app/api/ask/route.ts` | Bearer authentication, evidence selection, optional caching and citations |

Both detail routes derive static parameters from the portfolio and return a 404 for an unknown key. The sitemap uses the same content collections. [The site origin](../src/lib/site-url.ts) is shared by metadata, discovery files and contact origin checks.

## Interactions and motion

Files below live in [src/components](../src/components). Keep page data loading on the server and pass the values needed by each interactive component.

| Component | Behavior to preserve |
| --- | --- |
| Nav and CommandPalette | Build commands from sections, projects and work. Keep keyboard selection, focus, Escape and mobile search working. |
| Section, Metrics and StackTags | Share section structure, metric labels and ordered technology tags. |
| ExperienceCard and ProjectCard | Link to details. The spotlight hook writes pointer positions into CSS variables consumed by SpotlightGlow. |
| ArchitectureDiagram | Select the first node initially and expose the selected button with `aria-pressed`. |
| RagDemo and Contact | The RAG comparison is static. Contact links open an email client. Neither interaction calls the private AI endpoint. |

[The GSAP helper](../src/lib/gsap.ts) registers ScrollTrigger once in the browser. Scope timelines and triggers to their owner with `gsap.context` and revert the context on cleanup. Avoid global trigger cleanup because other components may still be mounted.

- **Hero** sequences the introduction and scrolls the grid with the page. Reduced motion shows the final text immediately.
- **Reveal and RevealGroup** run once when the container top reaches 85% of the viewport. The group staggers direct children, so an extra wrapper changes the animation.
- **CountUp** observes a 40% intersection threshold and animates numeric prefixes over 900 ms. Keep suffixes and decimal precision. Disconnect observers and cancel pending frames on cleanup. Reduced motion renders the final value.

For changes to these components, run [the browser checks](../tests/README.md) with both motion settings. The screenshot checks cover the hero. Inspect scrolling and hover behavior separately when editing other sections.
