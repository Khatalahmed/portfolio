# Private portfolio questions

The portfolio never calls this endpoint from the browser. No client settings or new pages are required. The endpoint returns 503 until configured.

## Server configuration

Set a random PORTFOLIO_AI_TOKEN of at least 32 characters in the server environment and the trusted calling service. Keep it out of browser code, source control and logs. Configure AZURE_OPENAI_ENDPOINT with the HTTPS resource origin ending in .openai.azure.com, AZURE_OPENAI_API_KEY and AZURE_OPENAI_DEPLOYMENT. Use a chat deployment supporting structured JSON output. AZURE_OPENAI_API_VERSION defaults to v1. Restart the local server or redeploy after changing settings.

Send a POST to `/api/ask` with a Bearer token and application/json. The only field is `question` (1–500 characters, 4096 bytes maximum for the request body).

```json
{ "question": "What was his degree?" }
```

The response includes an answer and up to three sources with a title and relative path. The server reads published Sanity data with the existing bundled fallback. Azure OpenAI receives the question and selected portfolio excerpts. The Vercel AI SDK requests fact numbers and the server assembles the answer from those facts. An empty sources array means no evidence was selected. Relevance still depends on the model. Invalid input returns 400, invalid authorization 401, unsupported media 415 and provider failures 503.

## Optional services

- Azure AI Search can prioritize existing paths. Run `node scripts/ai-search-export.mjs` with Node 24 from a reviewed release checkout. The JSON on stdout contains bundled content, including any local edits. Review it before uploading. Create an index with string fields id (key), path (retrievable) and content (searchable). Load the value array using the Azure document indexing operation. Refresh when published content changes and reconcile CMS edits before uploading. Set AZURE_SEARCH_SERVICE to the resource name, AZURE_SEARCH_INDEX to the index name and AZURE_SEARCH_QUERY_KEY to a query-only key. Search receives the question. Failure falls back to local ranking.
- For Langfuse, set LANGFUSE_BASE_URL to the HTTPS project host and supply LANGFUSE_PUBLIC_KEY and LANGFUSE_SECRET_KEY. The OTLP span includes timing, response status, source count and search hit count. It omits prompts, answers and credentials.

## Evaluation

Run `npm test` for offline checks. For live evaluation start `npm run dev` on port 3000 with the server settings above. In a second shell with PORTFOLIO_AI_TOKEN set, run `npx promptfoo eval -c evals/portfolio.yaml --no-cache`. This sends five sample questions through the configured providers and may incur charges. Keep local evaluation results private. To disable the endpoint, remove PORTFOLIO_AI_TOKEN and restart or redeploy.
