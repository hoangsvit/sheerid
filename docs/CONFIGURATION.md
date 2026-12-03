# Local configuration

[Documentation index](README.md)

The application uses a private JSON file, normally `config/sheerid.local.json`, based on the committed [sanitized example](../config/sheerid.example.json). The loader in [src/core/config.js](../src/core/config.js) validates configuration and rejects unsupported keys in validated sections.

## Configuration groups

| Group | Purpose |
| --- | --- |
| `app` | Application adapter identifier |
| `url` | Existing authorized verification reference (sensitive) |
| `data` | Authorized user details and institution metadata |
| `document` | Reference to original evidence the user may lawfully provide |
| `browser`, `selectors` | Local browser behavior and supported field definitions |
| `timeouts`, `polling`, `interaction` | Workflow timing configuration |
| `proxy` | Network configuration (may contain credentials) |
| `artifactsDir` | Local storage directory; defaults to .runs |
| `web` | Local queue configuration; default concurrency is 1 |

Only one document source may be configured. Use truthful details; do not generate, alter or impersonate eligibility evidence. Provider-required human checks remain manual. Do not attempt to work around provider restrictions.

## Privacy

- Never commit real local configuration files, documents, cookies, credentials, browser captures or task artifacts.
- Keep local files readable only by the authorized operator.
- Use sanitized placeholders and local fixtures in issues, screenshots and tests.
- See [Security](../SECURITY.md) for deployment and reporting guidance.

For service environment variables and network access requirements, see [Deployment](DEPLOYMENT.md).
