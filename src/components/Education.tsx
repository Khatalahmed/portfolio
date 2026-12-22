"use client";

import Image from "next/image";
import type { Portfolio } from "@/content/model";
import { useSpotlight } from "@/lib/spotlight";
import { SpotlightGlow } from "./SpotlightGlow";

export function Education({ education }: Pick<Portfolio, "education">) {
  const { ref, onMouseMove } = useSpotlight<HTMLElement>();

  return (
    <article
      ref={ref}
      onMouseMove={onMouseMove}
      className="group relative overflow-hidden rounded-xl border border-border bg-bg-elev transition-all duration-300 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[0_14px_44px_-14px_rgba(110,168,254,0.28)] md:grid md:grid-cols-[2fr_3fr]"
    >
      <SpotlightGlow />

      <div className="relative aspect-[16/9] w-full overflow-hidden bg-bg md:aspect-auto md:h-full">
        <Image
          src={education.image}
          alt=""
          fill
          sizes="(min-width: 768px) 400px, 100vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-bg-elev via-transparent to-transparent md:bg-gradient-to-l" />
      </div>

      <div className="relative z-20 p-6 sm:p-8">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">
          {education.degree}
        </p>
        <h3 className="mt-3 text-2xl font-semibold tracking-tight sm:text-[1.75rem]">
          {education.field}
        </h3>
        <p className="mt-3 text-fg-muted">{education.college}</p>
        <p className="mt-1 font-mono text-sm text-fg-faint">
          {education.university} · {education.location}
        </p>

        <p className="mt-6 border-l-2 border-accent-dim pl-4 text-sm leading-relaxed text-fg-muted">
          {education.note}
        </p>
      </div>
    </article>
  );
}
