// Live repo stats, fetched on the server and cached for an hour.
// Unauthenticated GitHub API allows 60 req/hr per IP — well inside budget
// with ISR. Every failure path returns null so the page never breaks.

export type RepoStats = {
  stars: number;
  forks: number;
  language: string | null;
  pushedAt: string;
  topics: string[];
  openIssues: number;
};

const OWNER = "Khatalahmed";

export async function getRepoStats(repo: string): Promise<RepoStats | null> {
  try {
    const res = await fetch(`https://api.github.com/repos/${OWNER}/${repo}`, {
      headers: { Accept: "application/vnd.github+json" },
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const d = await res.json();
    return {
      stars: d.stargazers_count ?? 0,
      forks: d.forks_count ?? 0,
      language: d.language ?? null,
      pushedAt: d.pushed_at ?? "",
      topics: Array.isArray(d.topics) ? d.topics : [],
      openIssues: d.open_issues_count ?? 0,
    };
  } catch {
    return null;
  }
}

export async function getAllRepoStats(
  repos: string[],
): Promise<Record<string, RepoStats | null>> {
  const results = await Promise.all(
    repos.map(async (r) => [r, await getRepoStats(r)] as const),
  );
  return Object.fromEntries(results);
}

/** "3 days ago" / "2 months ago" — relative, from an ISO timestamp. */
export function relativeTime(iso: string): string {
  if (!iso) return "";
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const days = Math.floor((Date.now() - then) / 86_400_000);
  if (days < 1) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}
