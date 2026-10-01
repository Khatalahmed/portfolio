"use client";

import { useCallback, useRef } from "react";

/**
 * Mouse-following spotlight glow. Attach `ref` and `onMouseMove` to a
 * `relative overflow-hidden` card root, then render `<SpotlightGlow />`
 * as its first child — it reads the CSS custom properties set here.
 */
export function useSpotlight<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  const onMouseMove = useCallback((e: React.MouseEvent<T>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    ref.current!.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
    ref.current!.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
  }, []);

  return { ref, onMouseMove };
}
