"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const motionPreference = typeof window === "undefined"
  ? null
  : window.matchMedia("(prefers-reduced-motion: reduce)");
const prefersReducedMotion = () => motionPreference?.matches ?? false;

function subscribeToMotionPreference(onChange: () => void) {
  motionPreference?.addEventListener("change", onChange);
  return () => motionPreference?.removeEventListener("change", onChange);
}

/**
 * Animates the numeric part of a metric when it scrolls into view.
 * Values like "33M (0.81%)" or "Telegram · WhatsApp" that do not start
 * with a number are rendered verbatim.
 */
export function CountUp({ value }: { value: string }) {
  const match = value.match(/^(~?)(\d+(?:\.\d+)?)([\s\S]*)$/);
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(match ? 0 : null);
  const numeric = match?.[2];
  const reduce = useSyncExternalStore(
    subscribeToMotionPreference,
    prefersReducedMotion,
    () => false,
  );

  useEffect(() => {
    if (!numeric || prefersReducedMotion()) return;
    const el = ref.current;
    if (!el) return;

    const target = parseFloat(numeric);
    const decimals = (numeric.split(".")[1] ?? "").length;
    let frame: number | undefined;
    let disposed = false;

    const io = new IntersectionObserver(
      (entries) => {
        if (disposed || frame !== undefined || !entries[0]?.isIntersecting) return;
        io.disconnect();

        const DURATION = 900;
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min((now - start) / DURATION, 1);
          // easeOutCubic
          const eased = 1 - Math.pow(1 - t, 3);
          setShown(parseFloat((target * eased).toFixed(decimals)));
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );

    io.observe(el);
    return () => {
      disposed = true;
      io.disconnect();
      if (frame !== undefined) cancelAnimationFrame(frame);
    };
  }, [numeric]);

  if (!match) return <>{value}</>;

  const decimals = (match[2].split(".")[1] ?? "").length;
  return (
    <span ref={ref}>
      {match[1]}
      {reduce ? match[2] : (shown ?? 0).toFixed(decimals)}
      {match[3]}
    </span>
  );
}
