import { expect, test, vi } from "vitest";
import { getAllRepoStats, getRepoStats } from "../../src/lib/github";
import { relativeTime } from "../../src/lib/relative-time";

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
  expect(
    await getAllRepoStats([{ repoName: "sample" }, { repoName: "missing" }]),
  ).toEqual({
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
  expect(await getRepoStats({ repoName: "offline" })).toBeNull();
  expect(await getRepoStats({ repoName: "malformed" })).toBeNull();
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

test("private projects never fetch and repeated names share a request", async () => {
  const request = vi.fn().mockResolvedValue(new Response(null, { status: 404 }));
  vi.stubGlobal("fetch", request);
  const hidden = { repoName: "internal", isPrivate: true };
  const visible = { repoName: "public" };
  expect(await getRepoStats(hidden)).toBeNull();
  expect(await getAllRepoStats([hidden, visible, { ...visible }])).toEqual({
    internal: null,
    public: null,
  });
  expect(request).toHaveBeenCalledTimes(1);
  expect(request.mock.calls[0][0]).toMatch(/\/public$/);
});

test("malformed statistics are omitted and requests have a deadline", async () => {
  const timeout = vi.spyOn(AbortSignal, "timeout");
  const request = vi
    .fn()
    .mockResolvedValue(Response.json({ stargazers_count: "invalid" }));
  vi.stubGlobal("fetch", request);
  try {
    expect(await getRepoStats({ repoName: "bad-data" })).toBeNull();
    expect(timeout).toHaveBeenCalledWith(4000);
    expect(request.mock.calls[0][1].signal).toBe(timeout.mock.results[0].value);
  } finally {
    timeout.mockRestore();
  }
});
