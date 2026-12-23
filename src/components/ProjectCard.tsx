"use client";

import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/content/site";
import type { RepoStats } from "@/lib/github";
import { relativeTime } from "@/lib/relative-time";
import { Metrics, StackTags } from "./Section";
import { RagDemo } from "./RagDemo";
import { useSpotlight } from "@/lib/spotlight";
import { SpotlightGlow } from "./SpotlightGlow";

function RepoBar({ stats }: { stats: RepoStats | null }) {
  if (!stats) return null;
  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[11px] text-fg-faint">
      <span className="flex items-center gap-1.5">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
        {stats.language ?? "—"}
      </span>
      <span>★ {stats.stars}</span>
      <span>pushed {relativeTime(stats.pushedAt)}</span>
    </div>
  );
}

export function ProjectCard({
  project,
  stats,
}: {
  project: Project;
  stats: RepoStats | null;
}) {
  const {
    slug,
    title,
    repoName,
    blurb,
    proves,
    metrics,
    stack,
    repo,
    demo,
    liveUrl,
    image,
    isPrivate,
  } = project;
  const { ref, onMouseMove } = useSpotlight<HTMLElement>();

  return (
    <article
      ref={ref}
      onMouseMove={onMouseMove}
      className="group relative overflow-hidden rounded-xl border border-border bg-bg-elev transition-all duration-300 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[0_14px_44px_-14px_rgba(110,168,254,0.28)]"
    >
      <SpotlightGlow />

      {image && (
        <div className="relative aspect-[21/9] w-full overflow-hidden bg-bg">
          <Image
            src={image}
            alt=""
            fill
            sizes="(min-width: 768px) 720px, 100vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-bg-elev via-transparent to-transparent" />
        </div>
      )}

      <div className="relative z-20 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
          <div className="min-w-0">
            <h3 className="text-2xl font-semibold tracking-tight sm:text-[1.75rem]">
              <Link
                href={`/projects/${slug}`}
                className="transition-colors hover:text-accent"
              >
                {title}
              </Link>
            </h3>
            <p className="mt-2 font-mono text-xs text-fg-faint">{repoName}</p>
          </div>
        </div>

        <RepoBar stats={stats} />

        <p className="mt-5 leading-relaxed text-fg-muted">{blurb}</p>

        {proves && (
          <p className="mt-4 border-l-2 border-accent-dim pl-4 text-sm leading-relaxed text-fg-muted">
            <span className="font-mono text-xs uppercase tracking-wide text-accent">
              Proves{" "}
            </span>
            {proves}
          </p>
        )}

        <Metrics items={metrics} className="mt-7 border-t border-border pt-6" />

        {demo === "acme-rag" && <RagDemo />}

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
          <StackTags items={stack} />
          <div className="flex shrink-0 items-center gap-4">
            {liveUrl && (
              <a
                href={liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-sm text-accent underline-offset-4 hover:underline"
              >
                Live demo ↗
              </a>
            )}
            <Link
              href={`/projects/${slug}`}
              className="font-mono text-sm text-accent underline-offset-4 hover:underline"
            >
              Case study →
            </Link>
            {isPrivate ? (
              <span className="font-mono text-sm text-fg-faint">
                Private repo
              </span>
            ) : (
              <a
                href={repo}
                className="font-mono text-sm text-fg-muted underline-offset-4 hover:text-fg hover:underline"
              >
                Source
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export function CompactCard({
  project,
  stats,
}: {
  project: Project;
  stats: RepoStats | null;
}) {
  const { ref, onMouseMove } = useSpotlight<HTMLElement>();

  return (
    <article
      ref={ref}
      onMouseMove={onMouseMove}
      className="group relative overflow-hidden rounded-lg border border-border bg-bg-elev p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[0_14px_44px_-14px_rgba(110,168,254,0.28)]"
    >
      <SpotlightGlow />

      <div className="relative z-20">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-xl font-semibold tracking-tight">
            <Link
              href={`/projects/${project.slug}`}
              className="transition-colors hover:text-accent"
            >
              {project.title}
            </Link>
          </h3>
          <a
            href={project.repo}
            className="shrink-0 font-mono text-xs text-accent underline-offset-4 hover:underline"
          >
            Source →
          </a>
        </div>

        <RepoBar stats={stats} />

        <p className="mt-3 text-sm leading-relaxed text-fg-muted">
          {project.blurb}
        </p>
        <div className="mt-4">
          <StackTags items={project.stack} />
        </div>
      </div>
    </article>
  );
}
