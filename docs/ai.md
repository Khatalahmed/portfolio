# Private portfolio questions

The portfolio never calls this endpoint from the browser. No client settings or new pages are required. The endpoint returns 503 until configured.

## Server configuration

Set a random PORTFOLIO_AI_TOKEN of at least 32 characters in the server environment and the trusted calling service. Keep it out of browser code, source control and logs.

Use the Git-ignored local `.env` file or the server environment. Never use NEXT_PUBLIC_ for any of these credentials. Restart the local server after changes. Local settings do not configure Vercel.

- GOOGLE_GENERATIVE_AI_API_KEY enables Gemini (default GEMINI_MODEL is gemini-3.1-flash-lite).
- GROQ_API_KEY enables Groq (default GROQ_MODEL is openai/gpt-oss-20b).
- With both keys, Gemini goes first and Groq receives the same evidence and question if generation fails, times out or selects only invalid positions. Each provider gets one attempt of up to nine seconds. A valid empty selection ends the request. With just one key only that provider runs.
- To use the legacy Azure deployment alone, unset both keys and set PORTFOLIO_ENABLE_AZURE=true with AZURE_OPENAI_ENDPOINT, AZURE_OPENAI_API_KEY and AZURE_OPENAI_DEPLOYMENT. AZURE_OPENAI_API_VERSION defaults to v1.

Only send questions appropriate for the configured providers. Keep private information out of prompts.

Send a POST to `/api/ask` with a Bearer token and application/json. The only field is `question` (1–500 characters, 4096 bytes maximum for the request body).

```json
{ "question": "What was his degree?" }
```

The response includes an answer and up to three sources with a title and relative path. The server reads published Sanity data with the existing bundled fallback. The selected model receives the question and selected portfolio excerpts. The Vercel AI SDK requests fact numbers and the server assembles the answer from those facts. An empty sources array means no evidence was selected. Relevance still depends on the model. Invalid input returns 400, invalid authorization 401, unsupported media 415 and provider failures 503.

## Verify a deployment

Use a trusted server client with the token in its environment. A configured endpoint rejects an unauthenticated request with 401. For an authenticated check, send the degree question above and look for the education citation. Inspect the `X-Portfolio-AI-Provider` response header. It identifies `gemini`, `groq`, `azure` or `cache`. A cached answer verifies retrieval only. Use a fresh question to check a live provider.

Run `npm test -- tests/unit/ask.test.ts` to exercise failure and fallback paths with mocked providers. To check Groq independently, start an isolated local server with only its provider key and the bearer token. Leave production settings unchanged.

## Optional services

- When UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are set, the endpoint caches evidence positions for ten minutes using a keyed digest of the model list, instructions, question and ranked excerpts. It allows five uncached questions per minute across the private endpoint, then returns 429. Redis read or counter failures return 503 to protect provider usage. Leave both values unset to skip Redis. This limit does not guarantee compliance with provider token or daily quotas.

- Azure AI Search can prioritize existing paths. Run `node scripts/ai-search-export.mjs` with Node 24 from a reviewed release checkout. The JSON on stdout contains bundled content, including any local edits. Review it before uploading. Create an index with string fields id (key), path (retrievable) and content (searchable). Load the value array using the Azure document indexing operation. Refresh when published content changes and reconcile CMS edits before uploading. Set AZURE_SEARCH_SERVICE to the resource name, AZURE_SEARCH_INDEX to the index name and AZURE_SEARCH_QUERY_KEY to a query-only key. Search receives the question. Failure falls back to local ranking.
- For Langfuse, set LANGFUSE_BASE_URL to the HTTPS project host and supply LANGFUSE_PUBLIC_KEY and LANGFUSE_SECRET_KEY. The OTLP span includes timing, response status, source count, search hit count and provider or cache label. It omits prompts, answers and credentials.

## Evaluation

Run `npm test` for offline checks. For live evaluation start `npm run dev` on port 3000 with the server settings above. In a second shell with PORTFOLIO_AI_TOKEN set, run `npx promptfoo eval -c evals/portfolio.yaml --no-cache`. The Promptfoo flag only disables its own cache. To exercise a single provider, unset the other key and both Redis settings in an isolated test server. This sends five sample questions through the configured providers and may incur charges. Keep local evaluation results private. To disable the endpoint, remove PORTFOLIO_AI_TOKEN and restart or redeploy.
