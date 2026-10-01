"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Animates the numeric part of a metric when it scrolls into view.
 * Values like "33M (0.81%)" or "Telegram · WhatsApp" that do not start
 * with a number are rendered verbatim.
 */
export function CountUp({ value }: { value: string }) {
  const match = value.match(/^(~?)(\d+(?:\.\d+)?)([\s\S]*)$/);
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(match ? 0 : null);
  const done = useRef(false);

  useEffect(() => {
    if (!match || done.current) return;
    const el = ref.current;
    if (!el) return;

    const target = parseFloat(match[2]);
    const decimals = (match[2].split(".")[1] ?? "").length;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setShown(target);
      done.current = true;
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || done.current) return;
        done.current = true;
        io.disconnect();

        const DURATION = 900;
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min((now - start) / DURATION, 1);
          // easeOutCubic
          const eased = 1 - Math.pow(1 - t, 3);
          setShown(parseFloat((target * eased).toFixed(decimals)));
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );

    io.observe(el);
    return () => io.disconnect();
  }, [match]);

  if (!match) return <>{value}</>;

  const decimals = (match[2].split(".")[1] ?? "").length;
  return (
    <span ref={ref}>
      {match[1]}
      {(shown ?? 0).toFixed(decimals)}
      {match[3]}
    </span>
  );
}
