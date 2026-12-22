import { afterEach, expect, test, vi } from "vitest";
import { localPortfolio, getPortfolio } from "../../src/content/portfolio";
import { errorOptions } from "../../src/lib/error-options";

const published = { _id: "portfolio", _type: "portfolio", ...localPortfolio };

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

function mockSanity() {
  vi.stubEnv("SANITY_PROJECT_ID", "test1234");
  vi.stubEnv("SANITY_DATASET", "production");
  vi.stubEnv("SANITY_READ_TOKEN", undefined);
  const request = vi.fn();
  vi.stubGlobal("fetch", request);
  return request;
}

test("an unconfigured portfolio works offline", async () => {
  const request = mockSanity();
  vi.stubEnv("SANITY_PROJECT_ID", undefined);
  expect(await getPortfolio()).toBe(localPortfolio);
  expect(request).not.toHaveBeenCalled();
});

test("Sanity reads only the published singleton and preserves existing content", async () => {
  const request = mockSanity().mockResolvedValue(Response.json({ result: published }));
  expect(await getPortfolio()).toEqual(localPortfolio);
  const [url, options] = request.mock.calls[0];
  expect(url.host).toBe("test1234.api.sanity.io");
  expect(url.searchParams.get("perspective")).toBe("published");
  expect(url.searchParams.get("query")).toContain('_id == "portfolio"');
  expect(options.headers).toEqual({});
  expect(options.next.revalidate).toBe(300);
});

test("a valid published change takes precedence and studio metadata stays server-side", async () => {
  const site = { ...published.site, available: false, _type: "object" };
  mockSanity().mockResolvedValue(Response.json({ result: { ...published, site } }));
  const result = await getPortfolio();
  expect(result.site).toEqual({ ...localPortfolio.site, available: false });
  expect(result).not.toHaveProperty("_id");
});

test("drafts, invalid publications, and network failures fall back as a whole", async () => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
  const request = mockSanity();
  for (const result of [
    null,
    { ...published, _id: "drafts.portfolio" },
    { ...published, studies: [] },
    { ...published, projects: [published.projects[0], ...published.projects] },
    {
      ...published,
      site: {
        ...published.site,
        socials: {
          github: "javascript:void(0)",
          linkedin: published.site.socials.linkedin,
        },
      },
    },
  ]) {
    request.mockResolvedValueOnce(Response.json({ result }));
    expect(await getPortfolio()).toBe(localPortfolio);
  }
  request.mockRejectedValueOnce(new Error("offline"));
  expect(await getPortfolio()).toBe(localPortfolio);
});

test("error reports omit personal context, request bodies, headers and query data", () => {
  const event = errorOptions.beforeSend({
    type: undefined,
    user: { id: "example" },
    request: {
      method: "GET",
      headers: { cookie: "example" },
      url: "https://example.org/?name=example",
      data: { name: "example" },
    },
  });
  expect(event).toEqual({ request: { method: "GET", url: "https://example.org/" } });
});
