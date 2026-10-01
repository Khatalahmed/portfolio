import { CountUp } from "./CountUp";

export function Section({
  id,
  label,
  title,
  note,
  children,
}: {
  id: string;
  label: string;
  title: string;
  note?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="border-b border-border">
      <div className="mx-auto max-w-5xl px-6 py-20 sm:py-28">
        <header className="mb-12">
          <p className="font-mono text-xs uppercase tracking-widest text-accent">
            {label}
          </p>
          <h2 className="mt-3 bg-gradient-to-b from-white via-zinc-200 to-zinc-400 bg-clip-text text-3xl font-semibold tracking-tight text-transparent sm:text-4xl">
            {title}
          </h2>
          {note && (
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-fg-muted">
              {note}
            </p>
          )}
        </header>
        {children}
      </div>
    </section>
  );
}

export function Metrics({
  items,
  className = "",
}: {
  items: { label: string; value: string }[];
  className?: string;
}) {
  if (items.length === 0) return null;
  return (
    <dl
      className={`grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4 ${className}`}
    >
      {items.map((m) => (
        <div key={m.label}>
          <dt className="font-mono text-[11px] uppercase tracking-wide text-fg-faint">
            {m.label}
          </dt>
          <dd className="mt-1.5 font-mono text-lg text-fg">
            <CountUp value={m.value} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function StackTags({ items }: { items: readonly string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((s) => (
        <li
          key={s}
          className="rounded border border-border px-2 py-0.5 font-mono text-xs text-fg-faint"
        >
          {s}
        </li>
      ))}
    </ul>
  );
}

/** A titled sub-section inside a /projects/[slug] or /experience/[id] page. */
export function DetailBlock({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-14 border-t border-border pt-9">
      <h2 className="mb-5 font-mono text-xs uppercase tracking-widest text-accent">
        {title}
      </h2>
      {children}
    </section>
  );
}
