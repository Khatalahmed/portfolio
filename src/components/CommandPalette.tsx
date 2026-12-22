"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export type Command = {
  id: string;
  label: string;
  hint: string;
  group: string;
  href: string;
  external?: boolean;
};

export function CommandPalette({ commands }: { commands: Command[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const resetSearch = useCallback(() => {
    setQuery("");
    setCursor(0);
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((c) =>
      `${c.label} ${c.hint} ${c.group}`.toLowerCase().includes(q),
    );
  }, [commands, query]);

  // Toggle on Cmd/Ctrl+K, close on Escape.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        resetSearch();
        setOpen((v) => !v);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [resetSearch]);

  useEffect(() => {
    if (open) {
      // Focus after paint so the input exists.
      const frame = requestAnimationFrame(() => inputRef.current?.focus());
      return () => cancelAnimationFrame(frame);
    }
  }, [open]);

  const run = useCallback(
    (c: Command) => {
      setOpen(false);
      if (c.external) {
        window.open(c.href, "_blank", "noopener,noreferrer");
      } else if (c.href.startsWith("#")) {
        document.querySelector(c.href)?.scrollIntoView({ behavior: "smooth" });
      } else {
        router.push(c.href);
      }
    },
    [router],
  );

  function onInputKey(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setCursor((c) => Math.min(c + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setCursor((c) => Math.max(c - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = results[cursor];
      if (target) run(target);
    }
  }

  // Keep the highlighted row in view.
  useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>(`[data-idx="${cursor}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [cursor]);

  return (
    <>
      {/* The palette holds every section, project and repo link, so it
          doubles as the mobile nav menu — it must stay reachable below sm. */}
      <button
        type="button"
        onClick={() => {
          resetSearch();
          setOpen(true);
        }}
        aria-label="Search ⌘K"
        className="flex items-center gap-2 rounded-md border border-border px-2.5 py-1.5 font-mono text-xs text-fg-faint transition-colors hover:border-border-strong hover:text-fg-muted"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          className="size-3.5 sm:hidden"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        >
          <circle cx="9" cy="9" r="6" />
          <path d="m17 17-4-4" strokeLinecap="round" />
        </svg>
        <span className="hidden sm:inline">Search</span>{" "}
        <kbd
          className="hidden rounded border border-border-strong px-1 text-[10px] sm:inline"
        >
          ⌘K
        </kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/70 p-4 pt-[12vh] backdrop-blur-sm"
          onClick={() => setOpen(false)}
          role="presentation"
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-xl border border-border-strong bg-bg-elev shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
          >
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setCursor(0);
              }}
              onKeyDown={onInputKey}
              placeholder="Jump to a project, section, or repo…"
              aria-label="Search"
              className="w-full border-b border-border bg-transparent px-4 py-3.5 text-sm text-fg outline-none placeholder:text-fg-faint"
            />

            <ul ref={listRef} className="max-h-80 overflow-y-auto p-2">
              {results.length === 0 && (
                <li className="px-3 py-6 text-center text-sm text-fg-faint">
                  No matches
                </li>
              )}
              {results.map((c, i) => (
                <li key={c.id} data-idx={i}>
                  <button
                    type="button"
                    onMouseEnter={() => setCursor(i)}
                    onClick={() => run(c)}
                    className={`flex w-full items-center justify-between gap-4 rounded-md px-3 py-2.5 text-left transition-colors ${
                      i === cursor ? "bg-accent-dim/30" : ""
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm text-fg">
                        {c.label}
                      </span>
                      <span className="block truncate font-mono text-[11px] text-fg-faint">
                        {c.hint}
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-[10px] uppercase tracking-wide text-fg-faint">
                      {c.group}
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-4 border-t border-border px-4 py-2.5 font-mono text-[10px] text-fg-faint">
              <span>↑↓ navigate</span>
              <span>⏎ open</span>
              <span>esc close</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
