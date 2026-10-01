"use client";

import Image from "next/image";
import Link from "next/link";
import type { Experience } from "@/content/site";
import { Metrics, StackTags } from "./Section";
import { caseStudies } from "@/content/details";
import { useSpotlight } from "@/lib/spotlight";
import { SpotlightGlow } from "./SpotlightGlow";

export function ExperienceCard({ item }: { item: Experience }) {
  const hasDetail = Boolean(caseStudies[item.id]);
  const { ref, onMouseMove } = useSpotlight<HTMLElement>();

  return (
    <article
      ref={ref}
      onMouseMove={onMouseMove}
      className="group relative overflow-hidden rounded-xl border border-border bg-bg-elev transition-all duration-300 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[0_14px_44px_-14px_rgba(110,168,254,0.28)]"
    >
      <SpotlightGlow />

      <div className="relative aspect-[21/9] w-full overflow-hidden bg-bg">
        <Image
          src={item.image}
          alt=""
          fill
          sizes="(min-width: 768px) 720px, 100vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-bg-elev via-transparent to-transparent" />
      </div>

      <div className="relative z-20 p-6 sm:p-9">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
          <span className="rounded border border-accent-dim px-2 py-0.5 font-mono text-xs text-accent">
            {item.kicker}
          </span>
          <span className="font-mono text-xs text-fg-faint">{item.period}</span>
        </div>

        <h3 className="mt-5 text-2xl font-semibold tracking-tight sm:text-[1.75rem]">
          {hasDetail ? (
            <Link href={`/experience/${item.id}`} className="transition-colors hover:text-accent">
              {item.project}
            </Link>
          ) : (
            item.project
          )}
        </h3>
        <p className="mt-2 font-mono text-sm text-fg-muted">
          {item.title} · {item.company}
        </p>

        <p className="mt-5 leading-relaxed text-fg-muted">{item.summary}</p>

        <Metrics
          items={item.metrics}
          className="mt-8 border-t border-border pt-7"
        />

        <ul className="mt-8 space-y-3 border-t border-border pt-7">
          {item.highlights.map((h, i) => (
            <li key={i} className="flex gap-3 text-sm leading-relaxed text-fg-muted">
              <span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-accent" />
              <span>{h}</span>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-7">
          <StackTags items={item.stack} />
          {hasDetail && (
            <Link
              href={`/experience/${item.id}`}
              className="shrink-0 font-mono text-sm text-accent underline-offset-4 hover:underline"
            >
              Case study →
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
