import { randomBytes } from "node:crypto";

// No question, answer, user identifiers, request headers or provider errors.
export async function trace(
  start: number,
  status: number,
  sources: number,
  searchHits: number,
  provider = "none",
) {
  const {
    LANGFUSE_BASE_URL: url,
    LANGFUSE_PUBLIC_KEY: pub,
    LANGFUSE_SECRET_KEY: secret,
  } = process.env;
  if (!url || !pub || !secret) return;
  try {
    const endpoint = new URL("/api/public/otel/v1/traces", url);
    if (endpoint.protocol !== "https:") return;
    const span = {
      traceId: randomBytes(16).toString("hex"),
      spanId: randomBytes(8).toString("hex"),
      name: "portfolio.ask",
      kind: 1,
      startTimeUnixNano: start + "000000",
      endTimeUnixNano: Date.now() + "000000",
      attributes: Object.entries({ status, sources, searchHits, provider }).map(
        ([key, n]) => ({
          key: "langfuse.trace.metadata." + key,
          value: { stringValue: String(n) },
        }),
      ),
      status: { code: status === 200 ? 1 : 2 },
    };
    const result = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: "Basic " + Buffer.from(pub + ":" + secret).toString("base64"),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        resourceSpans: [
          {
            resource: {
              attributes: [{ key: "service.name", value: { stringValue: "portfolio" } }],
            },
            scopeSpans: [{ scope: { name: "portfolio" }, spans: [span] }],
          },
        ],
      }),
      redirect: "error",
      signal: AbortSignal.timeout(1500),
    });
    if (!result.ok) console.warn("Portfolio trace rejected", result.status);
  } catch {
    console.warn("Portfolio trace unavailable");
  }
}
