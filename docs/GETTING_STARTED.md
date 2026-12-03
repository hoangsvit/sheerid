# Getting started

[Documentation index](README.md) · [Project README](../README.md)

## Requirements

- Node.js 22.15 or newer (CI tests Node.js 22 and 24).
- npm and Git.
- A supported local browser environment for authorized browser-assisted tasks.

## Install

```bash
git clone https://github.com/hoangsvit/sheerid.git
cd sheerid
npm ci
npm run frontend:install
```

The backend and frontend have separate committed npm lockfiles. The frontend installer uses npm ci.

## Local configuration

Linux/macOS:

```bash
cp config/sheerid.example.json config/sheerid.local.json
```

Windows PowerShell:

```powershell
Copy-Item config/sheerid.example.json config/sheerid.local.json
```

The [example](../config/sheerid.example.json) contains placeholders, not real student data. Review [Configuration](CONFIGURATION.md) and [Responsible use](../DISCLAIMER.md). Keep the local file private.

## Start and stop

```bash
npm run web
```

Open http://127.0.0.1:8787 in your browser. The preweb script type-checks and builds the frontend. To use another local port, pass it after the npm argument separator:

```bash
npm run web -- --port 8788
```

Press Ctrl+C to stop the local service. The application is not a public hosted service. The local request token is not an authentication mechanism.

## Useful development commands

| Command | Purpose |
| --- | --- |
| `npm run build:web` | Compile the NestJS backend and build local UI assets |
| `npm test` | Build UI and run automated tests |
| `npm start -- --help` | Display CLI help without running a workflow |
| `npm run browser:install` | Install the optional local browser adapter |

For fixture-based development, use [Development and testing](DEVELOPMENT.md). See [Troubleshooting](TROUBLESHOOTING.md) for installation errors.
