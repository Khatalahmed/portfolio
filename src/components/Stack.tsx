"use client";

import Image from "next/image";
import type { Portfolio } from "@/content/model";
import { RevealGroup } from "./Reveal";
import { useSpotlight } from "@/lib/spotlight";
import { SpotlightGlow } from "./SpotlightGlow";

type SkillGroup = Portfolio["skills"][number];

function SkillCard({ group }: { group: SkillGroup }) {
  const { ref, onMouseMove } = useSpotlight<HTMLDivElement>();

  return (
    <div
      ref={ref}
      onMouseMove={onMouseMove}
      className="group relative overflow-hidden rounded-xl border border-border bg-bg-elev transition-all duration-300 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[0_14px_44px_-14px_rgba(110,168,254,0.28)]"
    >
      <SpotlightGlow />

      <div className="relative aspect-[4/3] w-full overflow-hidden bg-bg">
        <Image
          src={group.image}
          alt=""
          fill
          sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-bg-elev via-transparent to-transparent" />
      </div>

      <div className="relative z-20 p-5">
        <h3 className="font-mono text-xs uppercase tracking-widest text-accent">
          {group.group}
        </h3>
        <ul className="mt-3.5 space-y-2">
          {group.items.map((i) => (
            <li key={i} className="text-sm text-fg-muted">
              {i}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function Stack({ skills }: Pick<Portfolio, "skills">) {
  return (
    <RevealGroup className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {skills.map((s) => (
        <SkillCard key={s.group} group={s} />
      ))}
    </RevealGroup>
  );
}
