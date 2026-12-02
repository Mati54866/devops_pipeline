# GitHub Actions Workflows

The repository uses three automated workflows under `.github/workflows/`:

## 1. CI (`ci.yml`)

- **Triggers**: Pushes and pull requests targeting `main`.
- **Jobs**:
  - `audit-dependencies`: Runs `npm audit` to catch known vulnerabilities.
  - `verify-package`: Validates `package.json`, formatting, and tests across Node.js versions.
  - `validate-pipeline`: Exercises CLI options and output formats in a matrix.

## 2. CodeQL (`codeql.yml`)

- **Triggers**: Pushes/PRs on `main` and a weekly scheduled scan.
- **Purpose**: Runs static analysis for JavaScript/TypeScript security and quality issues.

## 3. Dependency Review (`dependency-review.yml`)

- **Triggers**: Pull requests targeting `main`.
- **Purpose**: Blocks PRs that introduce vulnerable or disallowed dependencies.
