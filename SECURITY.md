# Security

## Reporting

Please report vulnerabilities privately to the repository maintainers when possible. Do not publish credentials, real verification links, student records or exploitable details in public issues.

## Operational guidance

- Run the web workbench on `127.0.0.1` unless an authenticated HTTPS reverse proxy is configured.
- Never commit `config/sheerid.local.json`, `.env`, student documents or `.runs/`.
- Limit access to trusted users and keep Node.js and dependencies up to date.
- Review the code and third-party dependencies before running them.
- Follow provider terms, privacy requirements and authorized-testing boundaries.

The local web API connects without a password prompt and implements origin validation and an automatic write-request token. Remote access controls belong to the reverse proxy or network.

The automatic token is a cross-site request protection mechanism, not user authentication. Anyone with network access to the workbench can retrieve it. HTTPS alone does not restrict access. Authenticate every route at the reverse proxy (including GET requests and static assets), restrict the upstream listener, and never expose the upstream port directly to the Internet.

The local interface masks proxy details by default and remasks them when the window loses focus. Masking is a visual privacy measure, not encryption. HTTP responses use no-store, a restrictive content security policy, frame denial and a permissions policy that disables unneeded device access. Missing frontend assets return a sanitized HTTP 503 instead of exposing filesystem paths.
