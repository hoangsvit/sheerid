# Troubleshooting

[Documentation index](README.md)

| Symptom | What to check |
| --- | --- |
| npm installation fails | Node.js >=22.15, npm version and both committed lockfiles; run npm ci and npm run frontend:install from root |
| Frontend build fails | Run npm run build:web and inspect TypeScript or Vite diagnostics |
| HTTP 503 / ASSET_UNAVAILABLE or page/assets not found | Confirm frontend/dist exists and rebuild using npm run build:web |
| Port already in use | Stop the old local process or choose a different local port |
| Service disconnected / session expired | Confirm the local server is running; refresh the page |
| Invalid configuration | Review the sanitized example and validate local JSON without publishing it |
| Job history unavailable | Check storage permissions and whether another instance owns the history; preserve a backup |
| HTTP 429 | Respect the provider's cooldown and Retry-After; do not automatically retry or bypass restrictions |
| Unconfirmed provider state | Treat the last confirmed response as historical; do not assume success |
| Browser tests skipped | Check required local browser availability and test output |
| CI failure | Read the first failing step and use the CI failure issue form with redacted evidence |

Do not delete history or lock files while a service may own them. Never share real verification URLs, private configuration, raw response bodies or credentials.

If a problem persists, open a [sanitized issue](https://github.com/hoangsvit/sheerid/issues/new/choose). Security reports belong in [private reporting](../SECURITY.md).
