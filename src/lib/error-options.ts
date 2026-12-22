import type { ErrorEvent } from "@sentry/nextjs";

// Error reporting only. Exclude request headers, payloads, query strings and user context.
export const errorOptions = {
  sendDefaultPii: false,
  maxBreadcrumbs: 0,
  beforeSend(event: ErrorEvent) {
    delete event.user;
    if (event.request) {
      const { method, url } = event.request;
      event.request = { method, url: url?.split(/[?#]/)[0] };
    }
    return event;
  },
};
