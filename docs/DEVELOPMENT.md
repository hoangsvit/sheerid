# Development and testing

[Documentation index](README.md) · [Contributing](../CONTRIBUTING.md)

## Set up

```bash
npm ci
npm run frontend:install
npm run build:web
npm test
```

Run these commands from the repository root. The pretest script builds the frontend; direct node test commands do not run that hook.

## Test scope

| Area | Coverage |
| --- | --- |
| Core and provider adapters | Local fixtures and mocked responses |
| Web API | Queue, history, HTTP errors and security headers |
| Frontend | Build output, Gelatin registry contract and UI fixtures |
| Documentation | Relative Markdown links to repository files |

Never use live verification services, real identities or real evidence to validate a contribution.

CI runs the UI and school-search fixtures with Chrome on Node 22 and Camoufox on Node 24. To reproduce the Camoufox run locally, run `npm run browser:install`, set `WORKBENCH_TEST_BROWSER=camoufox` and run `npm test`. Explicit browser selection fails the suite if that browser is unavailable.

To run those fixtures with Google Chrome installed:

Linux/macOS:
```bash
WORKBENCH_TEST_BROWSER=chromium npm test
```

Windows PowerShell:
```powershell
$env:WORKBENCH_TEST_BROWSER = "chromium"
npm test
Remove-Item Env:WORKBENCH_TEST_BROWSER
```

The default test mode skips browser-dependent fixtures if their required browser is unavailable. Report skipped tests explicitly. CI sets WORKBENCH_TEST_BROWSER=chromium for the web UI suite; some other browser-specific fixtures may still skip.

## Updating Gelatin UI

Use the [official Free registry](https://gelatinui.com/components?tier=free) configured in [frontend/components.json](../frontend/components.json). From frontend/, use the locally installed shadcn CLI to update only the intended component (for example, `npx shadcn add @gelatin-ui/button --yes --overwrite`). Review the source and lockfile diff, maintain the Free-only registry, and rerun typecheck/build/tests. Do not add Pro credentials or external runtime assets.

## GitHub Actions

[Tests workflow](../.github/workflows/ci.yml) · [Actions runs](https://github.com/hoangsvit/sheerid/actions)

CI runs on pull requests, pushes to main and manual dispatch. It uses Node.js 22 and 24 on Ubuntu, installs both lockfiles reproducibly, checks that Chrome is available and runs the test suite with Chromium fixtures enabled. Newer runs for the same PR/ref cancel obsolete runs. Workflow permissions are read-only.

Open the failed job, expand the failing step and reproduce it locally with the same Node major version. Distinguish dependency installation, build/typecheck, documentation link and test failures. A skipped test is not a pass. Do not paste sensitive job data or credentials into public issues.

## Pull request review

Keep changes small, include the reason and test evidence, and update the relevant guide. Review dependency and generated source changes. Do not merge failed checks. See [Contributing](../CONTRIBUTING.md).
