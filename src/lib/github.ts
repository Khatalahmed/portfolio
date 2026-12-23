import { cache } from "react";
import { z } from "zod";
import type { Project } from "../content/site";

export type RepoStats = {
  stars: number;
  forks: number;
  language: string | null;
  pushedAt: string;
  topics: string[];
  openIssues: number;
};

const OWNER = "Khatalahmed";

const REVALIDATE_SECONDS = 3600;
const TIMEOUT_MS = 4000;

type Repository = Pick<Project, "repoName" | "isPrivate">;
const count = z.number().int().nonnegative();
const responseSchema = z.object({
  stargazers_count: count,
  forks_count: count,
  language: z.string().nullable(),
  pushed_at: z.iso.datetime({ offset: true }).nullable(),
  topics: z.array(z.string()).optional(),
  open_issues_count: count,
});

// The abort signal opts out of automatic fetch deduplication. Memoize by
// name within a render, leaving persistent revalidation to Next.js.
const fetchStats = cache(async (repo: string): Promise<RepoStats | null> => {
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  try {
    const res = await fetch(`https://api.github.com/repos/${OWNER}/${repo}`, {
      headers: { Accept: "application/vnd.github+json" },
      next: { revalidate: REVALIDATE_SECONDS },
      signal,
    });
    if (!res.ok) {
      if (res.status !== 404) console.warn("GitHub stats unavailable", repo, res.status);
      return null;
    }
    const parsed = responseSchema.safeParse(await res.json());
    if (!parsed.success) {
      console.warn("Invalid GitHub stats", repo);
      return null;
    }
    const d = parsed.data;
    return {
      stars: d.stargazers_count,
      forks: d.forks_count,
      language: d.language,
      pushedAt: d.pushed_at ?? "",
      topics: d.topics ?? [],
      openIssues: d.open_issues_count,
    };
  } catch {
    console.warn(
      "GitHub stats unavailable",
      repo,
      signal.aborted ? "timeout" : "request failed",
    );
    return null;
  }
});

export async function getRepoStats({ repoName, isPrivate }: Repository) {
  return isPrivate ? null : fetchStats(repoName);
}

export async function getAllRepoStats(
  projects: readonly Repository[],
): Promise<Record<string, RepoStats | null>> {
  const unique = new Map(projects.map((p) => [p.repoName, p]));
  const results = await Promise.all(
    Array.from(
      unique,
      async ([name, project]) => [name, await getRepoStats(project)] as const,
    ),
  );
  return Object.fromEntries(results);
}
