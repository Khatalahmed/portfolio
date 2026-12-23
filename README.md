# Khatalahmed Ali’s portfolio

[Live portfolio](https://portfolio-khatalahmed.vercel.app) · [Sitemap](https://portfolio-khatalahmed.vercel.app/sitemap.xml) · [GitHub Actions](https://github.com/Khatalahmed/portfolio/actions/workflows/ci.yml)

This Next.js App Router site presents professional experience, independent projects and case studies. It uses TypeScript, React, Tailwind CSS and GSAP. Bundled content keeps all public pages available without a CMS account. The contact and AI endpoints are optional server features.

## Run locally

Use Node.js 24 and npm from the repository root.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). A fresh checkout needs no credentials to display the portfolio. Allow network access for fonts, remote imagery and public GitHub statistics. To enable a service, copy only the relevant settings from [.env.example](.env.example) into an ignored `.env.local` file and restart the server.

## Find the right guide

| Task | Guide |
| --- | --- |
| Trace a page, data source or animation | [Architecture and component responsibilities](docs/architecture.md) |
| Add a project, work entry or diagram | [Content editing](docs/content-management.md) |
| Edit the Sanity document | [Studio setup and publishing](studio/README.md) |
| Configure a service, release or roll back | [Environment and deployment](docs/deployment.md) |
| Maintain the private question endpoint | [AI providers and evaluations](docs/ai.md) |
| Diagnose a contact submission | [Contact API](docs/contact.md) |
| Review snapshots and accessibility reports | [Test guide](tests/README.md) |

## Check a change

Stop the development server before building in the same checkout. Install Chromium once per fresh Playwright setup.

```sh
npm run check
npm run build
npx playwright install chromium --only-shell
npm run test:e2e -- --workers=2
npm run analyze:report
```

The browser suite starts its own production server on port 3210. Use Windows to compare both committed hero screenshots. Run `npm run start` separately to inspect the build by hand.

Before editing framework code, read [AGENTS.md](AGENTS.md) and the relevant installed Next.js guide. Keep credentials and [generated output](docs/deployment.md#generated-files) out of commits.
