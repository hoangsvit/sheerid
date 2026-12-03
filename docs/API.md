# Local HTTP API

[Documentation index](README.md)

This is an internal workbench API, not an official SheerID API or a public integration service. The web UI is its primary consumer.

## Endpoints

The web API is locally hosted and has no application password or login cookie. Write requests require `X-Local-Token`, obtained automatically by the page from `GET /api/session`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/session` | Retrieve the session token |
| `GET` | `/api/form-defaults` | Retrieve only the configured first name, last name and birth date |
| `GET` | `/api/waiting-links` | Read saved canonical links in FIFO order |
| `POST` | `/api/waiting-links` | Append a JSON object with a `links` array, atomically deduplicated by verification ID (1 MiB request limit) |
| `DELETE` | `/api/waiting-links/:verificationId` | Remove a waiting link |
| `GET` | `/api/jobs` | List queue and task summaries |
| `POST` | `/api/jobs` | Queue a task |
| `GET` | `/api/jobs/:verificationId` | Read a task and its event history |
| `POST` | `/api/jobs/:verificationId/cancel` | Stop a task |
| `POST` | `/api/jobs/:verificationId/resume` | Resume a stopped task |
| `POST` | `/api/jobs/:verificationId/check-status` | Queue one read-only status check for a saved job |
| `DELETE` | `/api/jobs/:verificationId` | Delete a finished task |

## Security boundary

The token protects write requests from cross-site requests; it is not a login credential or an authentication system. The server also checks Host, Origin and fetch-site headers. Access to all routes, including GET endpoints, must be restricted in a remote deployment.

Responses use a structured error object with a code and message. Unexpected server errors do not disclose internal exception details. The HTTP layer sets no-store and security headers.

Never log or publish tokens, real verification identifiers, private form fields or raw provider responses. Consult [Security](../SECURITY.md) and [Deployment](DEPLOYMENT.md).
