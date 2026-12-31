# Branching and pull request policy

This document defines the Git workflow for Orvyn contributors.

## Decisions

- Integration and production source branch: `main`.
- Development model: trunk-based development with short-lived branches.
- Merge method: squash merge only.
- Production release: explicit maintainer approval after release checks.
- Direct pushes to `main`: prohibited once repository rules are enabled.

## Branch model

All work is proposed against `main`. Do not create a permanent `develop` branch.

Use short-lived branches with one of these prefixes:

| Prefix | Use | Example |
| --- | --- | --- |
| `feat/` | New functionality | `feat/exact-split-validation` |
| `fix/` | Bug fixes | `fix/biometric-navigation` |
| `docs/` | Documentation | `docs/contributor-guide` |
| `chore/` | Tooling and maintenance | `chore/ci-cache` |
| `refactor/` | Internal restructuring | `refactor/ledger-service` |
| `test/` | Test-only changes | `test/settlement-regressions` |
| `security/` | Security work | `security/backup-validation` |
| `hotfix/` | Urgent production fixes | `hotfix/1.0.1-login-crash` |
| `release/` | Release preparation only | `release/1.1.0` |

Branch names must be lowercase, descriptive, and hyphen-separated. Do not use personal names, spaces, or vague names such as `test`, `new`, `final`, or `latest`.

## Contributor workflow

1. Search existing issues and discussions before starting work.
2. Open an issue for bugs or feature proposals where one does not already exist. For small documentation-only corrections, an issue is optional.
3. Fork the repository if you are an external contributor.
4. Create a short-lived branch from the latest `main` in your fork.
5. Make a focused change. Avoid mixing unrelated work in one branch or PR.
6. Run the required local checks described in [CONTRIBUTING.md](../CONTRIBUTING.md).
7. Push the branch and open a pull request targeting `main`.
8. Respond to review feedback and keep the PR up to date.
9. After approval and required checks pass, a maintainer performs a squash merge.
10. Delete the source branch after merge.

Contributors do not need write access to the upstream repository. Do not ask for or use production signing credentials.

## Pull request and merge policy

Every PR must:

- Explain the problem and proposed solution.
- Link the related issue where applicable.
- Describe user-visible impact and relevant risks.
- Include tests or explain why tests are not applicable.
- Disclose database/schema migrations and data-compatibility implications.
- Pass all required CI checks.
- Have at least one approval from an authorised reviewer who is not the PR author, except for owner-authored PRs using the explicitly configured owner review exception.
- Have all review conversations resolved before merge.
- Pass every CI and security check, subject only to the narrowly scoped npm audit waiver below.

### CI and security waiver

Every check must pass before merge. The sole permitted exception is a temporary waiver of the `npm audit` check when that check fails exclusively because of an npm audit security advisory. The PR must identify the advisory, include a brief risk assessment, and link a remediation issue with a named owner and target date. The waiver does not mean the vulnerability is fixed.

No other check may be skipped or waived. Typecheck, tests, lint, formatting, CodeQL, dependency review, build checks, and all other required checks must pass. Do not use an owner/admin bypass to get around these requirements.

Use squash merging only. The resulting commit should follow Conventional Commits, for example:

- `feat(split): validate exact allocations`
- `fix(auth): handle unavailable biometrics safely`
- `docs(contributing): clarify fork workflow`
- `chore(ci): pin action permissions`

Contributor-authored PRs require independent approval. Owner-authored PRs may use the owner review exception described below, but this is not a formal self-approval. The owner exception must never be used to skip CI or security checks.

## Main branch protection

Repository administrators must configure a GitHub ruleset for `main` with:

- Require a pull request before merging.
- Require at least one approving review.
- Dismiss stale approvals when new commits are pushed.
- Require review conversations to be resolved.
- Require the required CI status checks.
- Require branches to be up to date before merging (or use a merge queue if adopted later).
- Restrict merge methods to squash.
- Block force pushes and branch deletion.
- Configure the owner exception only to address the review requirement on owner-authored PRs. Do not use it to bypass required CI or security checks.
- Do not allow general or routine administrator bypass of CI, security, or other merge requirements.
- The only permitted check waiver is the narrowly scoped npm audit security-advisory exception described above; every other check must pass.

The ruleset is a GitHub repository setting and is not activated merely by this document. Verify the actual ruleset in repository Settings before treating the branch as protected. GitHub's owner bypass capability is broader than a review-only exception in some configurations; administrators must ensure the effective settings do not permit bypassing CI/security checks. If GitHub cannot scope the bypass narrowly enough, use an independent reviewer for owner-authored PRs instead of a broad bypass.

## Releases

Only approved commits already reachable from `main` may be tagged for official releases. Release candidates and stable releases must follow the policy in [the release documentation](RELEASE.md) once that document is adopted. Creating a branch or tag does not itself authorise publication.

## Historical branches

Legacy branches are retained until their contents and any unique work have been reviewed. Do not force-update, rename, or delete historical branches as part of routine cleanup. New development must follow this policy and target `main`.
