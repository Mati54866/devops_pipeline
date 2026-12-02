# Troubleshooting Guide

## Exit Code `2` (Usage or Validation Error)

- Verify CLI flags against [CLI_REFERENCE.md](./CLI_REFERENCE.md).
- If using `--config`, ensure the JSON file matches `Downloads/devops-pipelines-main/devops.config.schema.json`.
- Check that environment variables such as `DEVOPS_UPPERCASE` or `DEVOPS_FORMAT` contain valid values.

## Exit Code `1` (Runtime or I/O Error)

- Confirm the target config path exists and is readable.
- Check filesystem permissions if writing logs or lockfiles.

## Stale Lockfiles

- If a process terminates abruptly while holding a lock created by `lib/lockfile.js`, remove the `.lock` file before retrying.

## Endpoint Health Check Timeouts

- Increase `timeoutMs` or `maxAttempts` in `lib/healthcheck.js` when waiting on slow-starting services in CI.
