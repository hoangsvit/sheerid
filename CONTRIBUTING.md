# Contributing

Contributions that improve reliability, safety, accessibility, documentation and maintainability of authorized workflows are welcome. Read [DISCLAIMER.md](DISCLAIMER.md) and [SECURITY.md](SECURITY.md) before contributing.

## 1. Find or report work

Search [existing issues](https://github.com/hoangsvit/sheerid/issues) and [pull requests](https://github.com/hoangsvit/sheerid/pulls). Use the [issue chooser](https://github.com/hoangsvit/sheerid/issues/new/choose) for bugs, feature requests, documentation updates and CI failures. Describe one actionable problem per issue using sanitized local fixtures.

Security vulnerabilities should be reported privately, not in public issues.

## 2. Prepare a branch

Fork the repository if you do not have write access. Work from an up-to-date main branch and create a focused topic branch, for example:

```bash
git switch -c docs/improve-setup-guide
npm ci
npm run frontend:install
```

Use clear English UI strings, documentation, commit messages and issue descriptions. Keep changes focused; prefer separate PRs for unrelated changes.

## 3. Implement and test

- Follow the [architecture](docs/ARCHITECTURE.md) and existing project conventions.
- Update both relevant lockfiles when dependencies change.
- Add regression tests using local fixtures or mocked responses.
- Run npm test; see [Development and testing](docs/DEVELOPMENT.md) for browser testing and CI.
- Update the canonical guide and example configuration when applicable.
- Do not include live verification links, student records, personal evidence, cookies, credentials, proxy secrets or runtime artifacts.
- Do not implement changes designed to bypass eligibility controls, human checks or provider restrictions.

## 4. Open a pull request

Target main, describe the problem and solution, link the issue (use Closes #NUMBER only when fully resolved), and report actual tests run, skipped tests and limitations. For UI changes, include sanitized screenshots using local fixtures when possible.

Maintain read-only CI permissions. Wait for checks to pass and address review feedback before merging. Maintainers review scope, safety, tests, compatibility and documentation.

## Documentation

Use the [documentation index](docs/README.md) to find the correct guide. Keep README concise and avoid duplicating detailed content.
