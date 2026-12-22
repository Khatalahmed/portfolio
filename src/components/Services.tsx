"use client";

import Image from "next/image";
import type { Service } from "@/content/site";
import { RevealGroup } from "./Reveal";
import { useSpotlight } from "@/lib/spotlight";
import { SpotlightGlow } from "./SpotlightGlow";

function ServiceCard({ service }: { service: Service }) {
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
          src={service.image}
          alt=""
          fill
          sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-bg-elev via-transparent to-transparent" />
      </div>

      <div className="relative z-20 p-5">
        <h3 className="text-xl font-semibold tracking-tight">{service.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-fg-muted">
          {service.description}
        </p>
      </div>
    </div>
  );
}

export function Services({ services }: { services: Service[] }) {
  return (
    <RevealGroup className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {services.map((s) => (
        <ServiceCard key={s.title} service={s} />
      ))}
    </RevealGroup>
  );
}
