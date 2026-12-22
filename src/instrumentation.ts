import type { Instrumentation } from "next";
import { errorOptions } from "./lib/error-options";

const dsn = process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN;

export async function register() {
  if (!dsn || process.env.NODE_ENV !== "production") return;
  const Sentry = await import("@sentry/nextjs");
  Sentry.init({ dsn, ...errorOptions });
}

export const onRequestError: Instrumentation.onRequestError = async (...args) => {
  if (!dsn || process.env.NODE_ENV !== "production") return;
  const Sentry = await import("@sentry/nextjs");
  Sentry.captureRequestError(...args);
};
