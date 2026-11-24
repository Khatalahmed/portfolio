// Static, zero-cost demo: the same question answered with and without RAG.
// Taken verbatim from the acme-ai-support evaluation notes.

export function RagDemo() {
  return (
    <div className="mt-7 rounded-lg border border-border bg-bg p-5">
      <p className="font-mono text-[11px] uppercase tracking-widest text-fg-faint">
        Where it started (v1) · fine-tuned alone vs. fine-tuned + RAG
      </p>

      <p className="mt-4 border-l-2 border-border-strong pl-4 text-sm italic leading-relaxed text-fg-muted">
        “My flight was delayed 5 hours. What compensation do I get?”
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="rounded-md border border-red-900/40 bg-red-950/15 p-4">
          <p className="font-mono text-xs text-red-400">
            ✕ fine-tuned model alone
          </p>
          <p className="mt-3 text-sm leading-relaxed text-fg-muted">
            “…you are entitled to a{" "}
            <span className="text-fg">full refund</span> under our delay{" "}
            <span className="text-fg">policy #4</span>…”
          </p>
          <p className="mt-3 font-mono text-[11px] leading-relaxed text-red-400/70">
            Perfect tone, invented policy. No such document exists.
            Confident and wrong.
          </p>
        </div>

        <div className="rounded-md border border-emerald-900/40 bg-emerald-950/15 p-4">
          <p className="font-mono text-xs text-emerald-400">
            ✓ fine-tuned model + RAG
          </p>
          <p className="mt-3 text-sm leading-relaxed text-fg-muted">
            “…a delay of 4–6 hours entitles you to a{" "}
            <span className="text-fg">₹3,000 travel voucher</span>…”
          </p>
          <p className="mt-2 font-mono text-[11px] text-fg-faint">
            📄 delay-compensation-policy.md
          </p>
          <p className="mt-3 font-mono text-[11px] leading-relaxed text-emerald-400/70">
            Same tone, grounded in canon. Cited. Shippable.
          </p>
        </div>
      </div>

      <p className="mt-5 text-sm leading-relaxed text-fg-muted">
        <span className="text-fg">Live-update proof:</span> editing the refund
        window from 7 to 5 business days in the policy document and rebuilding
        the index changed the answer to “5 business days” —{" "}
        <span className="text-fg">with zero retraining</span>.
      </p>
    </div>
  );
}
