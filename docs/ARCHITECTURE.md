# Architecture

This document describes the high-level structure and design decisions behind the **DevOps CI/CD Pipeline** project.

## Repository layout

```
devops_pipeline/
├── .github/
│   ├── ISSUE_TEMPLATE/        # Bug report and feature request forms
│   ├── workflows/
│   │   ├── ci.yml             # Main CI validation pipeline
│   │   ├── codeql.yml         # Scheduled CodeQL static analysis
│   │   └── dependency-review.yml  # PR dependency change review
│   ├── dependabot.yml         # Automated dependency updates
│   └── PULL_REQUEST_TEMPLATE.md
├── Downloads/
│   └── devops-pipelines-main/ # Node.js CLI application
│       ├── lib/               # Reusable utility modules
│       │   ├── checksum.js    # File hash / artifact verification
│       │   ├── color.js       # Terminal ANSI colour helpers
│       │   ├── env.js         # Typed environment variable accessors
│       │   ├── exit-codes.js  # Named process exit code constants
│       │   ├── logger.js      # Structured JSON-lines logger
│       │   ├── retry.js       # Async retry with exponential backoff
│       │   ├── sanitize.js    # Input sanitisation (ANSI, control chars)
│       │   ├── template.js    # {{key}} string interpolation
│       │   └── timer.js       # High-resolution step timing
│       ├── index.js           # CLI entry point and argument parser
│       ├── test.js            # Node.js built-in test runner suite
│       ├── package.json       # Project metadata and npm scripts
│       ├── devops.config.example.json
│       └── devops.config.schema.json
├── docs/
│   └── ARCHITECTURE.md        # This file
├── .editorconfig
├── .gitattributes
├── .gitignore
├── CONTRIBUTING.md
└── README.md
```

## CLI design

The `index.js` CLI follows a **pure-function architecture**: the `main()` function accepts its dependencies (argv, write, writeError, env, readInput) as parameters rather than reading globals directly. This makes the entire CLI deterministically testable without mocking the runtime.

### Message pipeline

```
┌──────────────┐    ┌──────────────┐    ┌────────────────┐    ┌──────────┐
│  Parse args  │───>│  Load config │───>│  Build messages│───>│  Format  │
│  & env vars  │    │  (optional)  │    │  (merge order) │    │  output  │
└──────────────┘    └──────────────┘    └────────────────┘    └──────────┘
```

**Message merge order** (later sources append):
1. Built-in defaults (`getMessages()`)
2. Config file messages (`config.messages`)
3. Environment messages (`DEVOPS_MESSAGES`)
4. CLI `--message` arguments

### Precedence hierarchy

For every option, the resolution order from highest to lowest priority is:
1. **CLI flags** (`--name`, `--format`, `--uppercase`, etc.)
2. **Environment variables** (`DEVOPS_GREETING_NAME`, `DEVOPS_FORMAT`, etc.)
3. **Config file** values (loaded via `--config` or `DEVOPS_CONFIG`)
4. **Built-in defaults**

## CI pipeline

The GitHub Actions CI workflow (`ci.yml`) runs three parallel jobs:

| Job | Purpose | Runs on |
|-----|---------|---------|
| **audit-dependencies** | `npm audit --audit-level=high` | Ubuntu |
| **verify-package** | `npm pack --dry-run` | Ubuntu |
| **validate-pipeline** | Syntax check + tests across OS × Node matrix | Ubuntu + Windows × Node 22, 24, 26 |

### Security workflows

- **CodeQL** (`codeql.yml`): Weekly static analysis of JavaScript/TypeScript code.
- **Dependency Review** (`dependency-review.yml`): Blocks PRs that introduce high-severity vulnerable dependencies.

## Library modules (`lib/`)

Each module in `lib/` is self-contained with no inter-module dependencies, making them safe to import individually:

| Module | Purpose |
|--------|---------|
| `exit-codes.js` | Named exit code constants (SUCCESS, RUNTIME_ERROR, USAGE_ERROR, etc.) |
| `logger.js` | Structured JSON-lines logger with configurable severity levels |
| `timer.js` | `startTimer(label)` → `stop()` → `{ elapsedMs, display }` |
| `sanitize.js` | Strip ANSI escapes, control characters, and enforce length limits |
| `env.js` | `requireEnv`, `optionalEnv`, `boolEnv`, `intEnv` typed accessors |
| `template.js` | `{{key}}` interpolation with strict mode and key extraction |
| `retry.js` | Exponential backoff with jitter for transient failure recovery |
| `color.js` | ANSI colours respecting `NO_COLOR` / `FORCE_COLOR` conventions |
| `checksum.js` | SHA-256 file hashing and artifact integrity verification |

## Testing strategy

Tests use the **Node.js built-in test runner** (`node:test`) with `node:assert/strict`. The test suite covers:

- **Unit tests**: Validate `getMessages()` and `main()` with injected dependencies.
- **Integration tests**: Exercise the CLI as a subprocess (`child_process.spawnSync`) to verify exit codes, stdout, and stderr.
- **File I/O tests**: Write to temp files and verify output format, append behaviour, and GitHub Actions protocol compliance.
