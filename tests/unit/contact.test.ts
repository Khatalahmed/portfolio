import { afterEach, expect, test, vi } from "vitest";
import { POST } from "../../src/app/api/contact/route";
import { siteUrl } from "../../src/lib/site-url";

const data = {
  name: "Sam",
  email: "visitor@example.org",
  message: "Hi",
  turnstileToken: "sample",
};
const valid = { success: true, hostname: siteUrl.hostname, action: "contact" };
function send(body: unknown = data, origin = siteUrl.origin) {
  return POST(
    new Request(new URL("/api/contact", siteUrl), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        origin,
        "x-vercel-forwarded-for": "192.0.2.3",
      },
      body: JSON.stringify(body),
    }),
  );
}
function providers(challenge: unknown = valid, count = 1) {
  const env = {
    VERCEL: "1",
    RESEND_API_KEY: "mock",
    CONTACT_FROM_EMAIL: "from@example.org",
    CONTACT_TO_EMAIL: "owner@example.org",
    TURNSTILE_SECRET_KEY: "mock",
    UPSTASH_REDIS_REST_URL: "https://example.org",
    UPSTASH_REDIS_REST_TOKEN: "mock",
  };
  for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value);
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json([{ result: count }, { result: 1 }, { result: 590 }]),
    )
    .mockResolvedValueOnce(Response.json(challenge))
    .mockResolvedValueOnce(Response.json({ id: "sent" }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
test("contact only delivers to the configured address after verification", async () => {
  const api = providers();
  expect((await send()).status).toBe(200);
  expect(api.mock.calls.map(([url]) => url)).toEqual([
    "https://example.org/multi-exec",
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    "https://api.resend.com/emails",
  ]);
  expect(api.mock.calls[0][1].body).not.toContain("192.0.2.3");
  expect(JSON.parse(api.mock.calls[2][1].body)).toMatchObject({
    to: ["owner@example.org"],
    reply_to: data.email,
  });
});
test("rejects invalid submissions before external calls", async () => {
  const api = providers();
  expect((await send(data, "https://other.example")).status).toBe(403);
  expect((await send({ ...data, to: "other@example.org" })).status).toBe(400);
  expect((await send({ ...data, message: "a".repeat(25000) })).status).toBe(413);
  vi.stubEnv("TURNSTILE_SECRET_KEY", "");
  expect((await send()).status).toBe(503);
  expect(api).not.toHaveBeenCalled();
});
test.each([
  { ...valid, success: false },
  { ...valid, hostname: "other.example" },
  { ...valid, action: "other" },
])("rejects invalid challenges %j", async (result) => {
  const api = providers(result);
  expect((await send()).status).toBe(403);
  expect(api).toHaveBeenCalledTimes(2);
});
test("limits submissions before verifying tokens", async () => {
  const api = providers(valid, 6);
  const result = await send();
  expect(result.status).toBe(429);
  expect(result.headers.get("Retry-After")).toBe("590");
  expect(api).toHaveBeenCalledTimes(1);
});
test("provider errors do not expose private details", async () => {
  const api = providers().mockReset().mockRejectedValue(new Error("private"));
  const result = await send();
  expect(result.status).toBe(503);
  expect(await result.json()).toEqual({ error: "unavailable" });
  expect(api).toHaveBeenCalledTimes(1);
});
