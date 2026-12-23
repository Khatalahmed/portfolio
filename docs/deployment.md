# Environment and deployment

## Set up a checkout

Use Node.js 24, run `npm ci` from the repository root and start with `npm run dev`. For a separate Sanity Studio installation, follow [the editor guide](../studio/README.md). The public site can use bundled content without any credentials.

Use [.env.example](../.env.example) as a list of variable names. Add only the settings you need to the ignored root `.env.local`. If an existing `.env` already contains a key, avoid overriding it with an empty value. Studio reads its own [environment settings](../studio/.env.example). Restart the local process after changes.

| Feature | Configuration and checks |
| --- | --- |
| Site origin | `NEXT_PUBLIC_SITE_URL` defaults to localhost on port 3000 locally and the portfolio domain on Vercel. Use the exact origin for contact submissions. |
| Search Console | `GOOGLE_SITE_VERIFICATION` holds the HTML tag's content value. Check the rendered homepage, [robots.txt](https://portfolio-khatalahmed.vercel.app/robots.txt) and [sitemap](https://portfolio-khatalahmed.vercel.app/sitemap.xml). |
| Published content | `SANITY_PROJECT_ID`, `SANITY_DATASET` and, for a private dataset, a server-only `SANITY_READ_TOKEN`. Check the published singleton if bundled data appears unexpectedly. |
| Monitoring | `NEXT_PUBLIC_SENTRY_DSN` enables browser reporting. `SENTRY_DSN` can override the server destination. Vercel Analytics and Speed Insights load when `VERCEL_ENV` is `production`. |
| Email | The [contact API](contact.md) needs all six server settings for Resend, Turnstile and Upstash. The visible email links work independently. |
| Questions | The [AI guide](ai.md) covers the private token, Gemini, Groq, optional Azure settings, Redis and Langfuse. Azure OpenAI is opt-in. The AI and contact limits use separate Redis keys. |

Keep API keys and private tokens server-side. Only use `NEXT_PUBLIC_` for values safe to expose in the browser. Store production values in the Vercel **mindlabz / portfolio** project under Environment Variables. Use sensitive production settings for private credentials. A local file is never a production configuration step. Redeploy after changing a production setting.

## Release checklist

1. Review `git status --short` and the diff against the current `origin/main`. Confirm the intended branch and release files. Run [the local checks](../README.md#check-a-change).
2. Push the branch and review its Vercel preview. [Portfolio checks](../.github/workflows/ci.yml) runs on pull requests, pushes to main and manual dispatch. To check a branch without a pull request, choose **Run workflow** and select that branch in [GitHub Actions](https://github.com/Khatalahmed/portfolio/actions/workflows/ci.yml).
3. Confirm the successful run belongs to the release commit. Inspect the Playwright and bundle reports. Compare hero screenshots, navigation, reduced motion and both detail route families. Preview credentials can differ from production.
4. Merge the reviewed change to `main`. The Git integration starts a Vercel production build. Check that both the main workflow and the deployment succeed for the expected Git revision.
5. Open [production](https://portfolio-khatalahmed.vercel.app), verify the sitemap routes, and check browser and runtime errors. Confirm the hero ends visible and the counters finish on scroll. When AI settings change, use the [private API checks](ai.md). Live provider calls may consume quota. Avoid sending contact test messages during routine page checks.

## Recovery

If a release breaks a page, identify the last healthy production deployment and its commit. Restore that deployment in Vercel, then revert or fix the offending change in Git before the next release. Verify the domain, affected routes and CI again. Separately check published Studio data and environment changes because a Git revert cannot undo either.

## Generated files

| Output | Where it belongs |
| --- | --- |
| Next build and bundle report | `.next/` including `.next/diagnostics/bundle-report.md` |
| Playwright reports and traces | `playwright-report/`, `test-results/` or `blob-report/` |
| Studio build, cache and seed | `studio/dist/`, `studio/.sanity/` and `studio/portfolio.ndjson` |
| Local exports, diagnostics and ad hoc screenshots | `artifacts/` at the repository root |
| Local Promptfoo state | `.promptfoo/` |

Keep the reviewed hero reference PNGs in `tests/e2e/portfolio.spec.ts-snapshots/`, the evaluation cases in `evals/` and both npm lockfiles under version control. Check an output path with `git check-ignore -v <path>`. Review local files before removing anything.
