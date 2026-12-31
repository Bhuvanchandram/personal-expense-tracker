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

All changes require at least one approval from an authorised reviewer other than the PR author. The maintainer merges approved PRs using squash merge only. Do not push directly to `main`.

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
