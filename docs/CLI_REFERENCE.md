# CLI Reference

This document summarizes the CLI options, configuration precedence, and exit codes for `devops-pipelines-main`.

## Usage

```bash
node Downloads/devops-pipelines-main/index.js [options]
```

## Configuration Precedence

Options are resolved from lowest to highest precedence:

1. Built-in defaults
2. JSON config file (`--config <path>` or `DEVOPS_CONFIG`)
3. Environment variables (`DEVOPS_NAME`, `DEVOPS_FORMAT`, `DEVOPS_SEPARATOR`, `DEVOPS_UPPERCASE`, `DEVOPS_MESSAGES`)
4. Command-line flags (`--name`, `--format`, `--separator`, `--uppercase`, `--message`)

## Output Formats

- `text`: Plain-text line-by-line output using the configured separator.
- `json`: Structured JSON payload suitable for downstream pipeline steps.

## Exit Codes

| Code | Meaning |
| --- | --- |
| `0` | Success |
| `1` | Runtime or I/O error |
| `2` | Usage or configuration validation error |
