# Contributing to Orvyn

Thank you for considering a contribution.

## Before you start

- Search the existing GitHub Issues and Pull Requests to avoid duplicate work.
- For a bug or feature, open or identify an issue before implementation. Small documentation corrections do not need a separate issue.
- Read [docs/BRANCHING.md](docs/BRANCHING.md) for branch naming, pull request, review and merge rules.
- External contributors should work in a fork. Upstream write access and production signing credentials are not required.

## Development setup

Use Node.js 22 and npm. From the repository root:

```bash
npm ci
npm run typecheck
npm run lint
npm run format:check
npm test
npx expo-doctor
```

If `format:check` is not yet available in the current branch, run `npx prettier --check .` and report any existing baseline failures separately. Do not silently reformat unrelated files.

## Branch and pull request

1. Create a short-lived branch from the latest `main` using a documented prefix such as `feat/`, `fix/`, `docs/`, or `chore/`.
2. Keep the change focused and use clear Conventional Commit messages.
3. Open a pull request against `main` using the repository template.
4. Link the related issue and include test evidence, screenshots for UI changes, and migration notes where applicable.
5. Address review feedback and ensure all required CI checks pass.

Contributor-authored PRs require at least one approval from an authorised reviewer other than the PR author. For owner-authored PRs, the repository owner may use the configured owner exception for the review requirement; this is not a formal self-approval and must not bypass CI or security checks. The maintainer merges approved PRs using squash merge only. Do not push directly to `main`.

All CI checks must pass before merge, except for one narrowly scoped, documented waiver: an npm audit check may be temporarily waived only when its failure is exclusively due to an npm audit security advisory. The PR must document the advisory and risk assessment and link a remediation issue with an owner and target date. Every other check—including typecheck, tests, lint, formatting, CodeQL, dependency review, and build checks—must pass. An audit waiver does not resolve the vulnerability; it must be tracked to remediation.

## Data safety and security

Never commit:

- Personal expense records, database files, exports, or backups.
- Passwords, API keys, access tokens, signing keystores, or service-role credentials.
- Real user information in fixtures, screenshots, logs, or issue reports.

Use synthetic test data. Report suspected vulnerabilities privately according to [SECURITY.md](SECURITY.md), not in a public issue.

## Pull request quality

- Add or update tests for behaviour changes and bug fixes.
- Explain any test that cannot be run.
- Call out database migrations and backward-compatibility risks.
- Avoid unrelated refactors.
- Do not claim a check passed unless it was actually run and its result is available.
