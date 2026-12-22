import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { z } from "zod";
import { siteUrl } from "../../../lib/site-url";

const settings = z.object({
  RESEND_API_KEY: z.string().trim().min(1),
  CONTACT_FROM_EMAIL: z.email(),
  CONTACT_TO_EMAIL: z.email(),
  TURNSTILE_SECRET_KEY: z.string().trim().min(1),
  UPSTASH_REDIS_REST_URL: z.url({ protocol: /^https$/ }),
  UPSTASH_REDIS_REST_TOKEN: z.string().trim().min(1),
});

const submission = z.strictObject({
  name: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .regex(/^[^\r\n]+$/),
  email: z.email().max(254),
  message: z.string().trim().min(1).max(4000),
  turnstileToken: z.string().trim().min(1).max(2048),
});

function failure(status: number, error: string) {
  return Response.json({ error }, { status });
}

async function post(url: string, body: unknown, key?: string) {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(key && { Authorization: `Bearer ${key}` }),
    },
    body: JSON.stringify(body),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error("Contact provider unavailable");
  return response.json() as Promise<unknown>;
}

const counters = z.tuple([
  z.object({ result: z.number().int().positive() }),
  z.object({ result: z.union([z.literal(0), z.literal(1)]) }),
  z.object({ result: z.number().int().positive() }),
]);

async function checkLimit(config: z.infer<typeof settings>, ip: string) {
  const digest = createHmac("sha256", config.UPSTASH_REDIS_REST_TOKEN)
    .update(ip)
    .digest("hex");
  const key = `portfolio:contact:${digest}`;
  const url = new URL("/multi-exec", config.UPSTASH_REDIS_REST_URL);
  const result = await post(
    url.href,
    [
      ["INCR", key],
      ["EXPIRE", key, 600, "NX"],
      ["TTL", key],
    ],
    config.UPSTASH_REDIS_REST_TOKEN,
  );
  const [count, , ttl] = counters.parse(result);
  return count.result > 5 ? ttl.result : 0;
}

export async function POST(request: Request) {
  if (request.headers.get("origin") !== siteUrl.origin) return failure(403, "forbidden");
  if (
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  ) {
    return failure(415, "json_required");
  }
  const config = settings.safeParse(process.env);
  if (!config.success) return failure(503, "unavailable");

  // Bound streamed requests even when Content-Length is absent.
  const reader = request.body?.getReader();
  if (!reader) return failure(400, "invalid_request");
  const bytes = new Uint8Array(24 * 1024);
  let size = 0;
  let input: unknown;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (size + value.length > bytes.length) {
        await reader.cancel();
        return failure(413, "too_large");
      }
      bytes.set(value, size);
      size += value.length;
    }
    input = JSON.parse(new TextDecoder().decode(bytes.subarray(0, size)));
  } catch {
    return failure(400, "invalid_request");
  }
  const parsed = submission.safeParse(input);
  if (!parsed.success) return failure(400, "invalid_request");
  const { name, email, message, turnstileToken } = parsed.data;
  const env = config.data;
  const ip =
    process.env.VERCEL === "1"
      ? request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim()
      : "127.0.0.1";
  if (!ip || !isIP(ip)) return failure(503, "unavailable");
  try {
    const wait = await checkLimit(env, ip);
    if (wait) {
      return Response.json(
        { error: "rate_limited" },
        {
          status: 429,
          headers: { "Retry-After": String(wait) },
        },
      );
    }
    const verification = await post(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      { secret: env.TURNSTILE_SECRET_KEY, response: turnstileToken },
    );
    const challenge = z
      .object({
        success: z.boolean(),
        action: z.string().optional(),
        hostname: z.string().optional(),
      })
      .parse(verification);
    if (
      !challenge.success ||
      challenge.hostname !== siteUrl.hostname ||
      challenge.action !== "contact"
    ) {
      return failure(403, "verification_failed");
    }
    const receipt = await post(
      "https://api.resend.com/emails",
      {
        from: env.CONTACT_FROM_EMAIL,
        to: [env.CONTACT_TO_EMAIL],
        reply_to: email,
        subject: "Portfolio inquiry",
        text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
      },
      env.RESEND_API_KEY,
    );
    z.object({ id: z.string().min(1) }).parse(receipt);
    return Response.json({ ok: true });
  } catch {
    return failure(503, "unavailable");
  }
}
