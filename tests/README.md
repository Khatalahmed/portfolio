# Portfolio checks

Use Node.js 24 and npm. From a fresh checkout run `npm ci` and
`npx playwright install chromium --only-shell`.

| Command                  | What it checks                                                               |
| ------------------------ | ---------------------------------------------------------------------------- |
| `npm run check`          | Tooling format, ESLint, Next.js route type generation, TypeScript and Vitest |
| `npm test`               | Zod content checks and GitHub helpers with mock responses                    |
| `npm run test:watch`     | Unit tests during editing                                                    |
| `npm run build`          | Production compilation and static generation                                 |
| `npm run test:e2e`       | The latest production build on desktop and mobile Chromium                   |
| `npm run analyze`        | Fresh build and first-load JavaScript sizes by route and chunk               |
| `npm run analyze:report` | Use the latest build to write `.next/diagnostics/bundle-report.md`           |

Run the production build before browser tests and rebuild after application changes.
Playwright starts and stops its own server on `127.0.0.1:3210`. The browser tests
skip remote Cloudinary images to avoid network variability. The build still needs
access to the existing font and social image providers.

Windows runs compare the hero against the original desktop and mobile screenshots.
Other platforms run the functional checks only. For intentional hero changes,
review the differences in `npx playwright show-report` before updating references
on Windows with `npm run test:e2e -- --update-snapshots=changed`.

The GitHub workflow runs on pull requests, pushes to main, and manual dispatch.
It saves the bundle report and keeps browser diagnostics on test failure.
`npm run format` targets the tests, tooling configs, workflow and package manifest
so it leaves existing application code and copy alone.
