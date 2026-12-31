---
name: orvyn-engineering
description: Work safely and efficiently in the Orvyn / Personal Expense Tracker React Native Expo repository. Use for implementation, debugging, testing, data persistence, Supabase backup, bill splitting, Android builds, CI, security, and release work.
---

# Orvyn Engineering Skill

Use this skill when making changes in this repository.

## Load context selectively

- Always read the root `AGENTS.md`.
- Read `docs/agent-memory.md` for project constraints and recent historical context.
- Read `docs/agent-code-map.md` to identify the likely entry points; do not read every mapped file.
- Then inspect only the files relevant to the requested task. Do not load the entire repository or conversation unless the task genuinely spans it.
- Treat the checked-out source and current GitHub state as authoritative. Memory can be stale.

## 1. Establish the working state

Run:

```bash
pwd
git status --short --branch
git branch --show-current
git log -1 --oneline
```

Identify the base branch and linked GitHub issue/PR. If the worktree is dirty, inspect the changes and preserve them. Never reset, clean, stash, or overwrite existing work without explicit permission.

## 2. Scope before coding

- Restate the requested behavior and acceptance criteria in a few lines.
- Identify the smallest set of source files, tests, and migrations involved.
- Inspect direct callers, imports, schemas, and tests before changing shared behavior.
- Avoid broad refactors, dependency upgrades, and repository-wide formatting unless explicitly requested.
- If requirements conflict with privacy, data integrity, security, or release controls, explain the conflict before implementation.

## 3. Implementation rules

### React Native / Expo / TypeScript

- Follow existing project patterns and installed Expo SDK compatibility.
- Prefer typed, small, testable functions and components.
- Keep platform-specific behavior explicit and verify Android behavior.
- Avoid introducing new dependencies when the existing stack can solve the problem.
- Do not upgrade Expo, React Native, React, or Expo Router major versions as an incidental fix.

### Financial data and persistence

- Treat transaction data as sensitive.
- Never add card-number storage, credentials to logs, or financial details to analytics.
- Check schema migrations, rollback/compatibility, and backup/restore behavior for every persistence change.
- Prevent duplicate transactions and silent data loss.
- Verify calculations for currency precision and rounding; use integer minor units where the existing data model supports it.
- For bill splitting, test equal, custom-amount, percentage, rounding, participant add/remove, and invalid totals. Ensure friends' shares do not appear in the user's personal expense totals unless the product requirement explicitly changes.

### Supabase

- Use only user-controlled Supabase projects for personal backups.
- Enforce per-user ownership with production-appropriate Row Level Security.
- Never embed a service-role key in the app, source, tests, screenshots, or documentation.
- Validate authentication, ownership boundaries, failure handling, retries, and restore behavior.
- Do not imply that backup is active or successful without checking the actual result.

### Security and dependencies

- Never run `npm audit fix --force`.
- Before dependency changes, inspect `npm audit`, `npm explain <package>`, and the lockfile dependency path.
- Prefer the smallest compatible update. Review manifest and lockfile diffs and run the full relevant test suite.
- Avoid new paid services, API keys, subscriptions, or billing exposure. Confirm current GitHub plan constraints before enabling a feature that may incur cost.

## 4. Verification

First inspect available scripts:

```bash
node --version
npm --version
node -e "console.log(require('./package.json').scripts)"
```

Use the scripts that actually exist. Typical checks:

```bash
npm ci
npm run typecheck
npm run lint
npm test -- --runInBand
npm run format:check
npx expo-doctor
git diff --check
```

Do not blindly run every check for a docs-only change. For source changes, run focused tests first and then relevant broader checks. For dependency changes, run install, typecheck, lint, tests, Expo Doctor, and audit as appropriate.

A check is only "passed" if it was executed and its result was inspected. Distinguish local checks, CI checks, and real-device checks.

## 5. GitHub workflow

- Use trunk-based development with short-lived branches.
- Never commit directly to `main`.
- PRs target `main`; squash merge only. For contributor-authored PRs, request repository-owner review from Bhuvanchandra M (`Bhuvanchandram`); he is the designated reviewer and approver.
- For owner-authored PRs, the owner may self-certify and merge without another person's approval when required CI checks pass. GitHub does not allow a PR author to submit a formal approving review on their own PR; use an owner/admin ruleset bypass or explicit exemption if branch protection requires approvals. Do not represent this as a formal self-approval review.
- Keep commits focused and PRs reviewable.
- Include summary, linked issue, tests run, risks, and migration notes in PR descriptions.
- Never merge, release, deploy, or change production settings without explicit maintainer approval.
- Never force-push or rewrite shared branch history.
- Do not create duplicate issues; search existing issues first.

## 6. Token and context efficiency

Use the code map as a router, not a checklist. The default is one target screen/module, its direct helper/service, and the relevant test(s). Expand only when the dependency path or regression risk requires it. Avoid loading the master handoff, all screens, or the full database layer for a narrow UI task.

- Start with the root instructions and the relevant memory section; do not paste this skill into every prompt.
- Search for exact symbols/terms before opening large files.
- Read targeted line ranges where possible.
- Avoid repeating facts already in the memory or issue.
- Keep plans and reports concise: goal, files, approach, verification, risks, next action.
- Do not emit full command output unless the user needs it to diagnose a failure.
- If an agent has a persistent memory feature, store only stable project constraints and pointers to these files. Do not duplicate this whole skill in agent memory.

## 7. Completion report

Report:
1. What changed and why.
2. Exact files changed.
3. Commands actually run and their outcomes.
4. Remaining risks or unverified behavior.
5. Git branch/commit/PR state.
6. The next action requiring user or maintainer input.

Never claim the work is complete if tests, builds, device behavior, or GitHub operations remain unverified.
