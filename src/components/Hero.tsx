"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import type { Profile } from "@/content/model";
import { getGsap, prefersReducedMotion } from "@/lib/gsap";

export function Hero({ site }: { site: Profile }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    if (prefersReducedMotion()) {
      root.querySelectorAll<HTMLElement>("[data-hero-item]").forEach((el) => {
        el.style.opacity = "1";
        el.style.transform = "none";
      });
      return;
    }

    const { gsap, ScrollTrigger } = getGsap();
    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .fromTo(
          '[data-hero-item="kicker"]',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.5 },
        )
        .fromTo(
          '[data-hero-item="title"]',
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.6 },
          "-=0.3",
        )
        .fromTo(
          '[data-hero-item="tagline"]',
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.55 },
          "-=0.35",
        )
        .fromTo(
          '[data-hero-item="subline"]',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.5 },
          "-=0.35",
        )
        .fromTo(
          '[data-hero-item="cta"]',
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.5, stagger: 0.06 },
          "-=0.3",
        )
        .fromTo(
          '[data-hero-item="loc"]',
          { opacity: 0 },
          { opacity: 1, duration: 0.5 },
          "-=0.2",
        );

      // Subtle parallax on the background grid — cheap transform-only scrub.
      if (gridRef.current) {
        gsap.to(gridRef.current, {
          yPercent: 12,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }
    }, root);

    return () => {
      ctx.revert();
      ScrollTrigger.getAll().forEach((t) => {
        if (t.trigger === root) t.kill();
      });
    };
  }, []);

  return (
    <section
      id="top"
      ref={rootRef}
      className="relative overflow-hidden border-b border-border"
    >
      {/* Decorative CSS background-image (not next/image) so it never
          competes as an LCP candidate — this is pure atmosphere, not
          content. Faded left-to-right so the headline stays fully legible
          over the network pattern concentrated on the right. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-right opacity-40"
        style={{
          backgroundImage:
            "url(https://res.cloudinary.com/bhoiaxss/image/upload/f_auto,q_auto,w_1920/v1789674591/lzwlp8guwwmw8xh8ogpx)",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-bg via-bg/70 to-transparent"
      />
      <div ref={gridRef} className="bg-grid absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto max-w-5xl px-6 py-24 sm:py-32">
        <div
          data-hero-item="kicker"
          className="flex items-center gap-3"
        >
          {/* Source is a 3:4 full-torso portrait, so the square crop is
              zoomed and anchored to the top to frame the head. */}
          <div className="relative size-14 shrink-0 overflow-hidden rounded-full border border-border-strong sm:size-[4.5rem]">
            <Image
              src={site.headshotUrl}
              alt={site.name}
              fill
              sizes="72px"
              priority
              className="origin-top scale-[1.6] object-cover object-top"
            />
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <p className="font-mono text-sm text-accent">{site.role}</p>

            {site.available && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-800/50 bg-emerald-950/30 px-2.5 py-1 font-mono text-[11px] text-emerald-300">
                <span aria-hidden="true" className="relative flex size-2">
                  {/* Auto-playing, so gate it behind motion-safe. */}
                  <span className="absolute inline-flex size-2 rounded-full bg-emerald-400 opacity-75 motion-safe:animate-ping" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                </span>
                {site.availabilityLabel}
              </span>
            )}
          </div>
        </div>

        <h1
          data-hero-item="title"
          className="mt-4 bg-gradient-to-b from-white via-zinc-200 to-zinc-400 bg-clip-text text-4xl font-medium tracking-tight text-transparent sm:text-6xl"
        >
          {site.name}
        </h1>

        <p
          data-hero-item="tagline"
          className="mt-6 max-w-2xl text-xl leading-snug text-fg sm:text-2xl"
        >
          {site.tagline}
        </p>

        <p
          data-hero-item="subline"
          className="mt-4 max-w-2xl leading-relaxed text-fg-muted"
        >
          {site.subline}
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <a
            data-hero-item="cta"
            href="#work"
            className="rounded-md bg-fg px-4 py-2 text-sm font-medium text-bg transition-opacity hover:opacity-90"
          >
            See the work
          </a>
          <a
            data-hero-item="cta"
            href={site.socials.github}
            className="rounded-md border border-border-strong px-4 py-2 text-sm text-fg-muted transition-colors hover:border-fg-faint hover:text-fg"
          >
            GitHub
          </a>
          <a
            data-hero-item="cta"
            href={site.socials.linkedin}
            className="rounded-md border border-border-strong px-4 py-2 text-sm text-fg-muted transition-colors hover:border-fg-faint hover:text-fg"
          >
            LinkedIn
          </a>
        </div>

        <p
          data-hero-item="loc"
          className="mt-8 font-mono text-xs text-fg-faint"
        >
          {site.location}
        </p>
      </div>
    </section>
  );
}
