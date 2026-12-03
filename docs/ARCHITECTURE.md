# Architecture

[Documentation index](README.md)

## Project layout

```text
frontend/
  components.json          Official Gelatin UI Free registry
  src/
    Workbench.tsx          React page and component composition
    controller.js          Local UI state / HTTP client
    controller.d.ts        Controller types
    components/ui/         Vendored registry components
    lib/                   Registry utilities
    style.css              Gelatin theme and app constraints
  dist/                    Generated local assets (ignored)
src/
  web/                     HTTP server, response policy, queue, history
    nest/                  TypeScript controllers, JobsService, VerificationWorker and JobRepository
    build/                 Compiled backend modules (ignored)
  core/                    Configuration, logging, workflow infrastructure
  apps/                    Provider adapters
  browser/                 Browser integration
tests/                     Local fixtures and regression tests
config/                    Sanitized example; local files ignored
deploy/                    Service and reverse-proxy examples
docs/                      Maintained documentation
.github/                   CI and contribution templates
```

## Runtime boundaries

The React view subscribes to the UI controller. The controller uses the same-origin local HTTP API. The Node server owns queue execution and persistence. Provider-specific processing is separate from presentation. The provider alone determines eligibility.

Vite generates index.html, app.js and style.css into frontend/dist. The backend serves these files through an explicit allowlist. No external component assets are loaded by the browser during normal use.

## UI design system

Official Gelatin UI Free components are checked into source, including Button, Input, Label, Card, Badge, Alert, Accordion, Scroll Area, Separator and Empty. They use Base UI, Tailwind Variants and Tailwind CSS 4. The theme follows the system color preference by default, with a local manual override. No Pro registry or Pro key is configured.

See the [official install guide](https://gelatinui.com/docs/install) and [Development](DEVELOPMENT.md) before changing registry components. Review generated files, dependencies and licensing before committing.

## Storage

SQLite stores task records keyed by verification ID and a separate FIFO waiting list. A transaction saves each admission and removes its waiting entry together. One process owns the database and imports existing version-1 JSON history on first startup. Sensitive configuration and runtime artifacts remain outside Git. See [Web workbench](WORKBENCH.md) for history semantics and [Security](../SECURITY.md) for privacy.
