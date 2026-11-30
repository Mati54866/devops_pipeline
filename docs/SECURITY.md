# Security Policy & Guidelines

## Dependency & Runtime Hygiene

- The CLI and `lib/` helpers target Node.js `>=22` and use zero third-party runtime dependencies.
- CI runs `npm audit` and `dependency-review` on pull requests, alongside weekly CodeQL static analysis.

## Handling Secrets

- Never commit `.env*` or `devops.config.local.json` files (both are listed in `.gitignore`).
- Use `lib/redact.js` (`redactSecrets`, `maskValue`) before logging configuration objects or URLs that may contain credentials.

## Artifact Integrity

- Use `lib/checksum.js` (`hashFile`, `verifyFile`) to compute and validate SHA-256 digests before promoting build artifacts.

## Reporting Issues

If you discover a security vulnerability, please open a private security advisory on GitHub rather than filing a public issue.
