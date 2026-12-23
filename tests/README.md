# Portfolio checks

Use Node.js 24 and npm. From a fresh checkout run `npm ci` and
`npx playwright install chromium --only-shell`.

| Command                  | What it checks                                                                       |
| ------------------------ | ------------------------------------------------------------------------------------ |
| `npm run check`          | Tooling format, ESLint, Next.js route type generation, TypeScript and Vitest         |
| `npm test`               | Component rendering, content, GitHub, CMS, contact and AI tests with mocked services |
| `npm run test:watch`     | Unit tests during editing                                                            |
| `npm run build`          | Production compilation and static generation                                         |
| `npm run test:e2e`       | The latest production build on desktop and mobile Chromium                           |
| `npm run analyze`        | Fresh build and first-load JavaScript sizes by route and chunk                       |
| `npm run analyze:report` | Use the latest build to write `.next/diagnostics/bundle-report.md`                   |

Run the production build before browser tests and rebuild after application changes.
Playwright starts and stops its own server on `127.0.0.1:3210`. The browser tests
skip remote Cloudinary images to avoid network variability. The build still needs
access to the existing font and social image providers.

Windows runs compare the hero against the original desktop and mobile screenshots.
Other platforms run the functional and accessibility checks. For intentional hero changes,
review the differences in `npx playwright show-report` before updating references
on Windows with `npm run test:e2e -- --update-snapshots=changed`.

The GitHub workflow runs on pull requests, pushes to main, and manual dispatch.
It cancels superseded pull request runs and keeps the Playwright report for
seven days, including accessibility findings on successful runs. It also saves
the production bundle report.
`npm run format` targets the tests, tooling configs, workflow and package manifest
so it leaves existing application code and copy alone.

## Accessibility

After the build, run `npm run test:e2e -- accessibility --workers=2` for the
accessibility suite alone. It checks all portfolio routes and the open command
palette with axe on desktop and mobile. Review the JSON attachments in
`npx playwright show-report` for violations and incomplete checks that need
manual review. Automated scans cannot establish full accessibility compliance.

The current design has two known contrast issues on both viewports.

- The red demo explanation on the homepage and ACME detail page measures 3.83:1.
- The selected command's hint and group label measure 4.2:1.

The test records these findings and fails on lower ratios or new violations.
Review any selector changes against the report. Remove a baseline entry when
its underlying issue is fixed.
