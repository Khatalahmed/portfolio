import { afterEach, expect, it, vi } from "vitest";
import { POST } from "../../src/app/api/ask/route";
import { citations } from "../../src/lib/ai/portfolio";

const token = "a".repeat(40);
function ask(question = "What was his degree?", auth = token) {
  return POST(
    new Request("http://localhost/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + auth },
      body: JSON.stringify({ question }),
    }),
  );
}
afterEach(() => vi.unstubAllEnvs());
function configure() {
  vi.stubEnv("PORTFOLIO_AI_TOKEN", token);
  vi.stubEnv("AZURE_OPENAI_ENDPOINT", "https://example.openai.azure.com");
  vi.stubEnv("AZURE_OPENAI_API_KEY", "test");
  vi.stubEnv("AZURE_OPENAI_DEPLOYMENT", "test");
  vi.stubEnv("AZURE_OPENAI_API_VERSION", "v1");
  for (const key of ["SANITY_PROJECT_ID", "LANGFUSE_BASE_URL", "AZURE_SEARCH_SERVICE"])
    vi.stubEnv(key, "");
}
it("blocks unconfigured, unauthorized and invalid requests before any calls", async () => {
  const mock = vi.fn();
  vi.stubGlobal("fetch", mock);
  configure();
  expect((await ask("degree", "invalid")).status).toBe(401);
  expect((await ask(" ")).status).toBe(400);
  expect((await ask("x".repeat(5000))).status).toBe(400);
  vi.stubEnv("PORTFOLIO_AI_TOKEN", "");
  expect((await ask()).status).toBe(503);
  expect(mock).not.toHaveBeenCalled();
});
it("uses the SDK with local evidence if search is unavailable", async () => {
  configure();
  vi.stubEnv("AZURE_SEARCH_SERVICE", "example");
  vi.stubEnv("AZURE_SEARCH_INDEX", "portfolio");
  vi.stubEnv("AZURE_SEARCH_QUERY_KEY", "test");
  const mock = vi
    .fn()
    .mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(
      Response.json({
        choices: [
          {
            index: 0,
            finish_reason: "stop",
            message: {
              role: "assistant",
              content: JSON.stringify({ indices: [0, 0, 999] }),
            },
          },
        ],
        usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 },
      }),
    );
  vi.stubGlobal("fetch", mock);
  const result = await ask();
  expect(result.status).toBe(200);
  expect(mock).toHaveBeenCalledTimes(2);
  expect(String(mock.mock.calls[1][0])).toContain(
    "example.openai.azure.com/openai/v1/chat/completions",
  );
  expect(await result.json()).toMatchObject({
    sources: [{ path: "/#education" }],
    answer: expect.stringContaining("Civil Engineering"),
  });
});
it("abstains when no evidence is selected", () => {
  expect(citations([], [-1, 99]).sources).toEqual([]);
});
