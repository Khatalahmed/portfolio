import { timingSafeEqual } from "node:crypto";
import { providers, selectEvidence, system } from "../../../lib/ai/providers";
import { quota } from "../../../lib/ai/quota";
import { z } from "zod";
import { getPortfolio } from "../../../content/portfolio";
import { publicFacts, rank, citations } from "../../../lib/ai/portfolio";
import { searchPaths } from "../../../lib/ai/search";
import { trace } from "../../../lib/ai/trace";

const input = z.strictObject({ question: z.string().trim().min(1).max(500) });
function reply(status: number, body: unknown) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}
async function parseInput(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return;
  const data = new Uint8Array(4096);
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (size + value.length > data.length) {
        await reader.cancel();
        return;
      }
      data.set(value, size);
      size += value.length;
    }
    return input.parse(JSON.parse(new TextDecoder().decode(data.subarray(0, size))))
      .question;
  } catch {
    return;
  }
}

export async function POST(request: Request) {
  const token = process.env.PORTFOLIO_AI_TOKEN;
  const list = providers(request.headers.get('X-Portfolio-Check') === 'verify-fallback');
  if (!token || token.length < 32 || !list.length)
    return reply(503, { error: "unavailable" });
  const actual = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from("Bearer " + token);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected))
    return reply(401, { error: "unauthorized" });
  if (
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  )
    return reply(415, { error: "json_required" });
  const question = await parseInput(request);
  if (!question) return reply(400, { error: "invalid_question" });
  const start = Date.now();
  let hits = 0;
  try {
    const [portfolio, paths] = await Promise.all([getPortfolio(), searchPaths(question)]);
    hits = paths.length;
    const facts = rank(publicFacts(portfolio), question, paths);
    const prompt = JSON.stringify({
      question,
      facts: facts.map(({ title, text }, index) => ({
        index,
        title,
        text: text.slice(0, 1200),
      })),
    });
    const store = quota(
      JSON.stringify([
        system,
        list.map(({ model }) => (typeof model === "string" ? model : model.modelId)),
        prompt,
      ]),
      request.signal,
    );
    const cached = await store?.read(facts.length);
    if (!cached && store && !(await store.allowed()))
      return reply(429, { error: "rate_limited" });
    const { indices, provider } = cached
      ? { indices: cached, provider: "cache" }
      : await selectEvidence(list, prompt, facts.length, request.signal);
    if (!cached && store)
      await store.write(indices).catch(() => {
        console.warn("Portfolio cache write failed");
      });
    const result = citations(facts, indices);
    await trace(start, 200, result.sources.length, hits, provider);
    const response = reply(200, result);
    response.headers.set("X-Portfolio-AI-Provider", provider);
    return response;
  } catch {
    await trace(start, 503, 0, hits);
    return reply(503, { error: "unavailable" });
  }
}
