import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename } from "node:path";
import { gzipSync } from "node:zlib";
import { z } from "zod";

const statsPath = ".next/diagnostics/route-bundle-stats.json";
if (!existsSync(statsPath)) {
  throw new Error("Missing Next.js route statistics. Run npm run build first.");
}

// Verify the diagnostic format before relying on it across Next.js upgrades.
const routes = z
  .array(
    z.object({
      route: z.string(),
      firstLoadChunkPaths: z.array(z.string()),
    }),
  )
  .min(1)
  .parse(JSON.parse(readFileSync(statsPath, "utf8")));

const chunks = new Map();
const kib = (bytes) => (bytes / 1024).toFixed(1);
const lines = [
  "## First-load JavaScript",
  "",
  "Sizes in KiB. Gzip is estimated per file. Shared files count once per route.",
  "",
  "| Route | Files | Raw | Gzip |",
  "| --- | ---: | ---: | ---: |",
];
for (const { route, firstLoadChunkPaths } of routes) {
  const paths = new Set(firstLoadChunkPaths);
  let raw = 0;
  let gzip = 0;
  for (const path of paths) {
    if (!chunks.has(path)) {
      const data = readFileSync(path);
      chunks.set(path, { raw: data.length, gzip: gzipSync(data).length, routes: [] });
    }
    const chunk = chunks.get(path);
    chunk.routes.push(route);
    raw += chunk.raw;
    gzip += chunk.gzip;
  }
  lines.push(`| \`${route}\` | ${paths.size} | ${kib(raw)} | ${kib(gzip)} |`);
}

lines.push("", "| File | Raw | Gzip | Routes |", "| --- | ---: | ---: | --- |");
for (const [path, chunk] of [...chunks].sort((a, b) => b[1].raw - a[1].raw)) {
  const usedBy = chunk.routes.length === routes.length ? "All" : chunk.routes.join(", ");
  lines.push(
    `| ${basename(path)} | ${kib(chunk.raw)} | ${kib(chunk.gzip)} | ${usedBy} |`,
  );
}
const report = lines.join("\n") + "\n";
console.log(report);
writeFileSync(".next/diagnostics/bundle-report.md", report);
if (process.env.GITHUB_STEP_SUMMARY)
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, report);
