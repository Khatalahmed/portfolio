import { expect, test, vi } from "vitest";
import { getAllRepoStats, getRepoStats, relativeTime } from "../../src/lib/github";

test("repository responses are mapped by name and failures stay isolated", async () => {
  const request = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({
        stargazers_count: 8,
        forks_count: 2,
        language: "Python",
        pushed_at: "2026-04-20T12:00:00Z",
        topics: ["rag"],
        open_issues_count: 3,
      }),
    )
    .mockResolvedValueOnce(new Response(null, { status: 404 }));
  vi.stubGlobal("fetch", request);
  expect(await getAllRepoStats(["sample", "missing"])).toEqual({
    sample: {
      stars: 8,
      forks: 2,
      language: "Python",
      pushedAt: "2026-04-20T12:00:00Z",
      topics: ["rag"],
      openIssues: 3,
    },
    missing: null,
  });
  expect(request).toHaveBeenCalledWith(
    "https://api.github.com/repos/Khatalahmed/sample",
    expect.objectContaining({ next: { revalidate: 3600 } }),
  );
});

test("the page can omit stats on network failures and invalid JSON", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(new Response("invalid")),
  );
  expect(await getRepoStats("offline")).toBeNull();
  expect(await getRepoStats("malformed")).toBeNull();
});

test("relative dates use the existing day, month and year boundaries", () => {
  const now = Date.UTC(2026, 5, 1);
  const clock = vi.spyOn(Date, "now").mockReturnValue(now);
  try {
    const ago = (days: number) =>
      relativeTime(new Date(now - days * 86400000).toISOString());
    expect([0, 1, 29, 30, 360].map(ago)).toEqual([
      "today",
      "yesterday",
      "29d ago",
      "1mo ago",
      "1y ago",
    ]);
    expect(relativeTime("invalid")).toBe("");
    expect(relativeTime("")).toBe("");
  } finally {
    clock.mockRestore();
  }
});
