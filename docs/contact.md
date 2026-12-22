# Portfolio contact API

The existing contact links still open the visitor's email client. No page
submits this endpoint or loads a Turnstile widget. The API is optional.

## Configuration

Set the following server variables in the intended environment. Keep real
values out of Git. Use .env.local for development.

- RESEND_API_KEY needs permission to send from CONTACT_FROM_EMAIL, a bare
  address on a verified sending domain. CONTACT_TO_EMAIL is the fixed inbox.
- UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN must belong to the
  same writable Redis database. Use separate databases for testing and production.
- TURNSTILE_SECRET_KEY belongs to the Cloudflare widget for the site's
  hostname. Set NEXT_PUBLIC_SITE_URL to the exact origin for each environment.
  Redeploy after configuring Vercel. The widget's public site key is only
  needed by a future client.

## Request

POST /api/contact accepts application/json from the configured Origin.
Provide name (1–100 characters), email, message (1–4000 characters) and
turnstileToken (a fresh token from a widget with action contact).
The total JSON body limit is 24 KiB. Do not include additional fields.

Redis limits valid submissions to five per ten minutes per Vercel client IP.
Only a keyed digest and counter are stored. Other hosts share one bucket.
Invalid challenges count toward the limit. Resend receives the message as
plain text with the visitor's address as Reply-To.

HTTP 200 means Resend accepted the message. It does not confirm inbox delivery.
400 indicates invalid data, 403 an origin or challenge mismatch, 413 an
oversized body, 415 an unsupported format and 429 a rate limit (see Retry-After).
503 indicates missing settings or provider failure. Avoid automatic retries
after a timeout because the provider may already have accepted the message.

Run npm test to exercise the API with mocked services. These tests send no email.
