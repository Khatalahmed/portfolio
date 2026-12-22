# Portfolio editor

The editor runs separately from the Next.js site. The Sanity **Portfolio**
project uses project ID `m5vm6hlh` and dataset `production`. The single editable
document has ID `portfolio`. Edits are saved as `drafts.portfolio`.

## Edit locally

1. From the repository root, use Node 24 and run `npm ci` and `npm --prefix studio ci` on a fresh checkout.
2. Set `SANITY_PROJECT_ID` and `SANITY_DATASET` in the root `.env.local`.
   Set `SANITY_STUDIO_PROJECT_ID` and `SANITY_STUDIO_DATASET` in `studio/.env.local`
   to the same values. Both files are ignored by Git.
3. Run `npm run cms:dev` and sign in at [localhost:3333](http://localhost:3333).
   Use the Portfolio document to edit the profile, education, work, projects,
   skills, services and case studies. Keep changes in draft until ready to publish.

The application reads only the published singleton. It checks for fresh data
after five minutes on a subsequent request. Without a valid publication, the
site uses the complete local content from `src/content/site.ts` and
`src/content/details.ts`. To test this fallback offline, unset `SANITY_PROJECT_ID`.
The public dataset requires no viewer token. Keep any future private dataset
token in the server-only `SANITY_READ_TOKEN` variable.

Keep route IDs and slugs stable. Each experience entry and featured project
needs a case study with a matching key. Keep project repository URLs consistent
with the repository name. Remote image URLs must point to the configured
Cloudinary account. The public site rejects an invalid snapshot as a whole.

## Check and maintain

- `npm run cms:build` builds the editor locally.
- `npm run cms:seed` writes an ignored draft export at `studio/portfolio.ndjson`.
  It does not upload or publish anything. The initial draft already exists.
- `npm run check` checks the application, content and fallback logic.
- `npm run build` followed by `npm run test:e2e` checks the public routes.
  The browser tests compare against the original local portfolio, so review
  expected changes when publishing intentional content edits.

## Monitoring and indexing

Vercel production builds load Web Analytics and Speed Insights. Check the
project dashboards after deployment. Set `NEXT_PUBLIC_SENTRY_DSN` before
building to enable browser and server error reporting. Set `SENTRY_DSN` only
when the server should use a separate destination. Error events exclude request
headers, request bodies, query parameters from the request URL and user context.

The production environment uses `GOOGLE_SITE_VERIFICATION` for the HTML tag.
After deployment verify the URL-prefix property in Search Console and submit
[the sitemap](https://portfolio-khatalahmed.vercel.app/sitemap.xml).
Use `NEXT_PUBLIC_SITE_URL` to override the canonical site origin for a new domain.
