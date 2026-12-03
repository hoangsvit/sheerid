# Verification Workbench

[![Tests](https://github.com/hoangsvit/sheerid/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/hoangsvit/sheerid/actions/workflows/ci.yml)
![Node.js](https://img.shields.io/badge/Node.js-22.15%2B-339933)
![React](https://img.shields.io/badge/React-19-61DAFB)
![License](https://img.shields.io/badge/License-ISC-blue)

A local Node.js workbench for **authorized educational verification workflow testing**, with a React interface built using official Gelatin UI Free components.

> **Responsible use:** Use only your own or explicitly authorized information and original evidence. Do not impersonate students, fabricate evidence, circumvent safeguards or obtain benefits for which you are ineligible. This independent project is not affiliated with SheerID and does not determine eligibility. See [DISCLAIMER.md](DISCLAIMER.md).

## Features

- Responsive React interface with system, light and dark appearance preferences.
- Local task queue, saved history and clear progress states.
- Read-only status checks and separately identified provider results.
- Manual handling of any provider-required human verification.
- Local storage and privacy-conscious event logging.
- Mocked regression tests, Chromium UI fixtures and reproducible builds.

## Quick start

Requires Node.js **22.15+** and npm (Node.js 22 and 24 are tested).

```bash
git clone https://github.com/hoangsvit/sheerid.git
cd sheerid
npm ci
npm run frontend:install
```

Create an ignored local configuration from [the sanitized example](config/sheerid.example.json). Follow the [setup guide](docs/GETTING_STARTED.md) before starting the application.

```bash
npm run web
```

Open http://127.0.0.1:8787. The application builds its UI automatically. Keep it local unless access is protected by an authenticated HTTPS reverse proxy.

## Documentation

| Guide | Contents |
| --- | --- |
| [Getting started](docs/GETTING_STARTED.md) | Requirements, Windows/Linux/macOS setup and commands |
| [Configuration](docs/CONFIGURATION.md) | Local configuration groups and privacy |
| [Web workbench](docs/WORKBENCH.md) | Queue, history and interpretation of task/provider states |
| [Architecture](docs/ARCHITECTURE.md) | Frontend, backend, storage and Gelatin UI |
| [Local API](docs/API.md) | HTTP contract and response semantics |
| [Browser workflow](docs/browser-workflow.md) | High-level authorized workflow and manual checks |
| [Deployment](docs/DEPLOYMENT.md) | Private service and reverse-proxy requirements |
| [Development and testing](docs/DEVELOPMENT.md) | Development commands and CI checks |
| [Troubleshooting](docs/TROUBLESHOOTING.md) | Common local build, startup and state errors |
| [Documentation index](docs/README.md) | All guides in one place |

## Technology

| Layer | Stack |
| --- | --- |
| UI | React 19, TypeScript, official [Gelatin UI Free](https://gelatinui.com/components?tier=free) |
| UI foundations | Base UI, Tailwind CSS 4, Tailwind Variants, Lucide |
| Build | Vite, npm lockfiles |
| Backend | NestJS 11, TypeScript, Node.js ESM |
| Storage | SQLite for waiting links and task history |
| Tests | Node.js test runner, Playwright, mocked fixtures |
| CI | GitHub Actions (Node.js 22 / 24) |

## Contributing and support

Read [CONTRIBUTING.md](CONTRIBUTING.md) before submitting changes. Use the [issue forms](https://github.com/hoangsvit/sheerid/issues/new/choose) for reproducible bugs, feature proposals, documentation corrections or CI failures. Browse [open issues](https://github.com/hoangsvit/sheerid/issues), [pull requests](https://github.com/hoangsvit/sheerid/pulls) and [CI runs](https://github.com/hoangsvit/sheerid/actions).

Report vulnerabilities privately as described in [SECURITY.md](SECURITY.md). Never post live verification links, personal details, documents or credentials.

## License

Project code is licensed under the [ISC License](LICENSE). Third-party components and services retain their applicable terms. See [DISCLAIMER.md](DISCLAIMER.md).
