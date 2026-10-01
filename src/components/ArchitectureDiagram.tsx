"use client";

import { useState } from "react";
import type { DiagramNode } from "@/content/details";

const KIND_STYLE: Record<DiagramNode["kind"], string> = {
  input: "border-sky-800/60 bg-sky-950/25 text-sky-300",
  process: "border-border-strong bg-bg-elev text-fg",
  store: "border-violet-800/60 bg-violet-950/25 text-violet-300",
  guard: "border-amber-800/60 bg-amber-950/25 text-amber-300",
  output: "border-emerald-800/60 bg-emerald-950/25 text-emerald-300",
};

const KIND_LABEL: Record<DiagramNode["kind"], string> = {
  input: "input",
  process: "process",
  store: "store",
  guard: "guardrail",
  output: "output",
};

export function ArchitectureDiagram({
  nodes,
  caption,
}: {
  nodes: DiagramNode[];
  caption: string;
}) {
  const [activeId, setActiveId] = useState(nodes[0]?.id ?? "");
  const active = nodes.find((n) => n.id === activeId) ?? nodes[0];

  return (
    <div className="rounded-xl border border-border bg-bg-elev p-5 sm:p-7">
      <p className="text-sm leading-relaxed text-fg-muted">{caption}</p>

      <ol className="mt-6 flex flex-wrap items-center gap-x-1.5 gap-y-3">
        {nodes.map((n, i) => (
          <li key={n.id} className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveId(n.id)}
              aria-pressed={n.id === activeId}
              className={`rounded-md border px-3 py-2 text-left font-mono text-xs transition-all ${
                KIND_STYLE[n.kind]
              } ${
                n.id === activeId
                  ? "ring-2 ring-accent ring-offset-2 ring-offset-[color:var(--bg-elev)]"
                  : "opacity-70 hover:opacity-100"
              }`}
            >
              {n.label}
            </button>
            {i < nodes.length - 1 && (
              <span aria-hidden="true" className="text-fg-faint">
                →
              </span>
            )}
          </li>
        ))}
      </ol>

      {active && (
        <div className="mt-6 rounded-lg border border-border bg-bg p-5">
          <div className="flex items-baseline gap-3">
            <h4 className="font-mono text-sm text-fg">{active.label}</h4>
            <span className="font-mono text-[11px] uppercase tracking-wide text-fg-faint">
              {KIND_LABEL[active.kind]}
            </span>
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-fg-muted">
            {active.detail}
          </p>
        </div>
      )}

      <p className="mt-4 font-mono text-[11px] text-fg-faint">
        Click any stage to inspect it.
      </p>
    </div>
  );
}
