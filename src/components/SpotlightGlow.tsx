/**
 * Renders the radial glow that follows the cursor. Must be the first child
 * of a card root that has `group`, `relative`, and the `useSpotlight`
 * ref/handler attached.
 */
export function SpotlightGlow() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      style={{
        background:
          "radial-gradient(420px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(110,168,254,0.10), transparent 45%)",
      }}
    />
  );
}
