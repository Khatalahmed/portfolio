import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getPortfolio } from "@/content/portfolio";
import { getRepoStats } from "@/lib/github";
import { relativeTime } from "@/lib/relative-time";
import { Metrics, StackTags, DetailBlock } from "@/components/Section";
import { ArchitectureDiagram } from "@/components/ArchitectureDiagram";
import { RagDemo } from "@/components/RagDemo";
import { Footer } from "@/components/Contact";

export async function generateStaticParams() {
  const { projects } = await getPortfolio();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { projects, site } = await getPortfolio();
  const project = projects.find((p) => p.slug === slug);
  if (!project) return {};
  return {
    title: `${project.title} — ${site.name}`,
    description: project.blurb,
  };
}

export default async function ProjectPage({
  params,
}: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const { projects, site, studies } = await getPortfolio();
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();

  const study = studies.find(s => s.key === slug);
  const stats = await getRepoStats(project);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-border bg-bg/80 backdrop-blur-md">
        <nav className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <Link
            href="/#projects"
            className="font-mono text-sm text-fg-muted transition-colors hover:text-fg"
          >
            ← All work
          </Link>
          {project.isPrivate ? (
            <span className="font-mono text-xs text-fg-faint">Private repo</span>
          ) : (
            <a
              href={project.repo}
              className="font-mono text-sm text-accent underline-offset-4 hover:underline"
            >
              Source →
            </a>
          )}
        </nav>
      </header>

      <main className="flex-1">
        <article className="mx-auto max-w-3xl px-6 py-16 sm:py-20">
          <p className="font-mono text-xs text-fg-faint">{project.repoName}</p>
          <h1 className="mt-3 bg-gradient-to-b from-white via-zinc-200 to-zinc-400 bg-clip-text text-3xl font-medium tracking-tight text-transparent sm:text-4xl">
            {project.title}
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-fg-muted">
            {project.blurb}
          </p>
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-block font-mono text-sm text-accent underline-offset-4 hover:underline"
            >
              Try the live demo ↗
            </a>
          )}

          {stats && (
            <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-3 rounded-lg border border-border bg-bg-elev px-5 py-4 font-mono text-xs">
              <div className="flex gap-2">
                <dt className="text-fg-faint">stars</dt>
                <dd className="text-fg">{stats.stars}</dd>
              </div>
              {stats.language && (
                <div className="flex gap-2">
                  <dt className="text-fg-faint">language</dt>
                  <dd className="text-fg">{stats.language}</dd>
                </div>
              )}
              <div className="flex gap-2">
                <dt className="text-fg-faint">last push</dt>
                <dd className="text-fg">{relativeTime(stats.pushedAt)}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="text-fg-faint">forks</dt>
                <dd className="text-fg">{stats.forks}</dd>
              </div>
            </dl>
          )}

          <Metrics
            items={project.metrics}
            className="mt-10 border-t border-border pt-9"
          />

          {study && (
            <>
              <DetailBlock title="The problem">
                <p className="leading-relaxed text-fg-muted">{study.problem}</p>
              </DetailBlock>

              {study.architecture && (
                <DetailBlock title="Architecture">
                  <ArchitectureDiagram
                    nodes={study.architecture.nodes}
                    caption={study.architecture.caption}
                  />
                </DetailBlock>
              )}

              <DetailBlock title="Approach">
                <ul className="space-y-3.5">
                  {study.approach.map((a, i) => (
                    <li
                      key={i}
                      className="flex gap-3 leading-relaxed text-fg-muted"
                    >
                      <span className="mt-1 shrink-0 font-mono text-xs text-accent">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              </DetailBlock>

              <DetailBlock title="Decisions">
                <div className="space-y-7">
                  {study.decisions.map((d) => (
                    <div key={d.title}>
                      <h3 className="font-medium text-fg">{d.title}</h3>
                      <p className="mt-2 leading-relaxed text-fg-muted">
                        {d.body}
                      </p>
                    </div>
                  ))}
                </div>
              </DetailBlock>

              {project.demo === "acme-rag" && (
                <DetailBlock title="Version one: see it fail, then work">
                  <RagDemo />
                </DetailBlock>
              )}

              {study.tradeoff && (
                <DetailBlock title="Being honest about it">
                  <div className="rounded-lg border border-amber-900/40 bg-amber-950/10 p-5">
                    <h3 className="font-medium text-amber-300">
                      {study.tradeoff.title}
                    </h3>
                    <p className="mt-2 leading-relaxed text-fg-muted">
                      {study.tradeoff.body}
                    </p>
                  </div>
                </DetailBlock>
              )}
            </>
          )}

          <div className="mt-14 border-t border-border pt-9">
            <StackTags items={project.stack} />
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-bg transition-opacity hover:opacity-90"
              >
                Live demo ↗
              </a>
            )}
            {!project.isPrivate && (
              <a
                href={project.repo}
                className="rounded-md bg-fg px-4 py-2 text-sm font-medium text-bg transition-opacity hover:opacity-90"
              >
                View source
              </a>
            )}
            <Link
              href="/#projects"
              className="rounded-md border border-border-strong px-4 py-2 text-sm text-fg-muted transition-colors hover:border-fg-faint hover:text-fg"
            >
              Back to all work
            </Link>
          </div>
        </article>
      </main>
      <Footer site={site} />
    </>
  );
}
