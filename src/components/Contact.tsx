"use client";

import Image from "next/image";
import type { Profile } from "@/content/model";
import { RevealGroup } from "./Reveal";
import { useSpotlight } from "@/lib/spotlight";
import { SpotlightGlow } from "./SpotlightGlow";

function contactLinks(site: Profile) {
  return [
    { href: `mailto:${site.email}`, label: "Email", value: site.email },
    { href: site.socials.github, label: "GitHub", value: "Khatalahmed" },
    {
      href: site.socials.linkedin,
      label: "LinkedIn",
      value: "khatalahmed-ali",
    },
  ];
}

export function Contact({ site }: { site: Profile }) {
  const links = contactLinks(site);
  const { ref, onMouseMove } = useSpotlight<HTMLDivElement>();

  return (
    <div
      ref={ref}
      onMouseMove={onMouseMove}
      className="group relative overflow-hidden rounded-xl border border-border bg-bg-elev md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
    >
      <SpotlightGlow />

      {/* Portrait source is 3:5, so it gets its own tall column rather than
          being cropped into a wide banner. */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-bg md:aspect-auto md:h-full">
        <Image
          src="/contact-photo.webp"
          alt={site.name}
          fill
          sizes="(min-width: 768px) 40vw, 100vw"
          className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
        />
        {/* Blends the photo's daylight tones into the dark panel. */}
        <div className="absolute inset-0 bg-gradient-to-t from-bg-elev via-bg-elev/20 to-transparent md:bg-gradient-to-r md:from-transparent md:via-bg-elev/10 md:to-bg-elev" />
      </div>

      <div className="relative z-20 flex flex-col justify-center p-6 sm:p-8">
        <RevealGroup className="grid gap-4">
          {links.map((l) => (
            <a
              key={l.label}
              href={l.href}
              className="group/link rounded-lg border border-border bg-bg p-5 transition-colors hover:border-border-strong"
            >
              <p className="font-mono text-xs uppercase tracking-widest text-fg-faint">
                {l.label}
              </p>
              <p className="mt-2 truncate text-sm text-fg-muted transition-colors group-hover/link:text-accent">
                {l.value}
              </p>
            </a>
          ))}
        </RevealGroup>
      </div>
    </div>
  );
}

export function Footer({ site }: { site: Profile }) {
  return (
    <footer className="mx-auto w-full max-w-5xl px-6 py-10">
      <p className="font-mono text-xs text-fg-faint">
        {site.name} · {site.role} · {site.location}
      </p>
    </footer>
  );
}
