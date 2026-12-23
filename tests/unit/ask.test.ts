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
  for (const key of [
    "GOOGLE_GENERATIVE_AI_API_KEY",
    "GROQ_API_KEY",
    "UPSTASH_REDIS_REST_URL",
    "UPSTASH_REDIS_REST_TOKEN",
  ])
    vi.stubEnv(key, "");
  vi.stubEnv("PORTFOLIO_ENABLE_AZURE", "true");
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
function both() {
  configure();
  vi.stubEnv("GOOGLE_GENERATIVE_AI_API_KEY", "google-test");
  vi.stubEnv("GROQ_API_KEY", "groq-test");
}
function gemini(indices: number[]) {
  return Response.json({
    candidates: [
      {
        content: { role: "model", parts: [{ text: JSON.stringify({ indices }) }] },
        finishReason: "STOP",
      },
    ],
    usageMetadata: { promptTokenCount: 10, candidatesTokenCount: 4, totalTokenCount: 14 },
  });
}
it("accepts Gemini abstention without sending the question to Groq", async () => {
  both();
  const mock = vi.fn().mockResolvedValueOnce(gemini([]));
  vi.stubGlobal("fetch", mock);
  const response = await ask();
  expect(response.status).toBe(200);
  expect(response.headers.get("X-Portfolio-AI-Provider")).toBe("gemini");
  expect((await response.json()).sources).toEqual([]);
  expect(mock).toHaveBeenCalledTimes(1);
  expect(String(mock.mock.calls[0][0])).toContain("generativelanguage.googleapis.com");
});
it.each(["quota", "invalid indices", "timeout"])(
  "uses Groq once after Gemini reports %s",
  async (reason) => {
    both();
    const mock = vi.fn();
    if (reason === "timeout")
      mock.mockRejectedValueOnce(new DOMException("Timeout", "TimeoutError"));
    else
      mock.mockResolvedValueOnce(
        reason === "quota" ? new Response(null, { status: 429 }) : gemini([999]),
      );
    mock.mockResolvedValueOnce(
      Response.json({
        choices: [
          {
            index: 0,
            finish_reason: "stop",
            message: { role: "assistant", content: '{"indices":[0]}' },
          },
        ],
        usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 },
      }),
    );
    vi.stubGlobal("fetch", mock);
    const response = await ask();
    expect(response.status).toBe(200);
    expect(response.headers.get("X-Portfolio-AI-Provider")).toBe("groq");
    expect((await response.json()).sources[0].path).toBe("/#education");
    expect(mock).toHaveBeenCalledTimes(2);
    expect(String(mock.mock.calls[1][0])).toContain("api.groq.com");
  },
);
it("returns a generic 503 when both providers fail and skips Azure", async () => {
  both();
  const mock = vi.fn().mockRejectedValue(new Error("internal detail"));
  vi.stubGlobal("fetch", mock);
  const response = await ask();
  expect(response.status).toBe(503);
  expect(await response.json()).toEqual({ error: "unavailable" });
  expect(mock).toHaveBeenCalledTimes(2);
});
it("uses cached positions and limits uncached requests without exposing prompts to Redis", async () => {
  both();
  vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://example.upstash.io");
  vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "redis-test");
  const mock = vi
    .fn()
    .mockResolvedValueOnce(Response.json([{ result: "[0]" }]))
    .mockResolvedValueOnce(Response.json([{ result: null }]))
    .mockResolvedValueOnce(Response.json([{ result: 6 }, { result: 0 }]));
  vi.stubGlobal("fetch", mock);
  expect((await ask()).status).toBe(200);
  expect((await ask("What is his job?")).status).toBe(429);
  expect(mock).toHaveBeenCalledTimes(3);
  expect(JSON.stringify(mock.mock.calls)).not.toContain("What");
});
