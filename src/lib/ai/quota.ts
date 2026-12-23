import { createHmac } from "node:crypto";
import { z } from "zod";

// Store only evidence positions. A changed question, model or ranking gets a new key.
export function quota(identity: string, signal: AbortSignal) {
  const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: key } = process.env;
  if (!url && !key) return;
  if (!url || !key || new URL(url).protocol !== "https:")
    throw new Error("Incomplete Redis settings");
  const id = createHmac("sha256", key).update(identity).digest("hex");
  const cacheKey = "portfolio:ask:v1:" + id;
  async function request(commands: (string | number)[][]) {
    const response = await fetch(new URL("/multi-exec", url), {
      method: "POST",
      headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify(commands),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.any([signal, AbortSignal.timeout(1500)]),
    });
    if (!response.ok) throw new Error("Redis unavailable");
    return response.json();
  }
  return {
    async read(count: number) {
      const [{ result }] = z
        .tuple([z.object({ result: z.string().nullable() })])
        .parse(await request([["GET", cacheKey]]));
      if (result === null) return;
      return z
        .array(z.number().int().nonnegative().lt(count))
        .max(3)
        .parse(JSON.parse(result));
    },
    async allowed() {
      const counter = "portfolio:ask:requests";
      const [{ result }] = z
        .tuple([
          z.object({ result: z.number().int().positive() }),
          z.object({ result: z.number() }),
        ])
        .parse(
          await request([
            ["INCR", counter],
            ["EXPIRE", counter, 60, "NX"],
          ]),
        );
      return result <= 5;
    },
    async write(indices: number[]) {
      await request([["SET", cacheKey, JSON.stringify(indices), "EX", 600]]);
    },
  };
}
