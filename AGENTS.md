# Coding agent instructions

This file is the repository entrypoint for AI coding agents. Read it before changing code.

## Fast-start context

1. Read [the agent memory](docs/agent-memory.md) for compact project context, decisions, and known risks.
2. Read [the codebase map](docs/agent-code-map.md) to locate the smallest relevant code surface.
3. Read [the Orvyn engineering skill](.agents/skills/orvyn-engineering/SKILL.md) for the working method and task-specific verification.
4. Inspect the current checkout before relying on remembered paths, versions, branch names, or implementation details. The memory and map are navigation aids, not substitutes for source code.

## Non-negotiable workflow

- Preserve existing user changes. Start with `git status --short --branch`; do not reset, clean, stash, checkout over, or overwrite user work without explicit permission.
- Work on a short-lived branch from the correct base. Never commit directly to `main`.
- Do not merge pull requests, publish releases, deploy, or change production settings without explicit maintainer approval.
- Keep changes scoped to the issue. Avoid drive-by refactors and mass formatting.
- Prefer the smallest safe patch. Explain why each changed file is needed.
- Never run `npm audit fix --force`, upgrade Expo/React Native major versions, or alter lockfiles casually. Inspect the dependency graph and proposed changes first.
- Never expose secrets, tokens, Supabase credentials, signing material, personal financial data, or local environment files. Do not add real credentials to tests or examples.
- Treat financial records as sensitive. Preserve the user's local-first/private-data model and verify migrations/backups before changing persistence.
- Do not claim a test, build, audit, or device check passed unless it was actually run and its result inspected.

## Token-efficient execution

- Do not reread the entire repository or conversation by default. Start from the relevant file(s), their direct imports/callers, tests, and the memory/skill links above.
- Use targeted search and narrow file reads. Expand scope only when dependencies or tests show it is necessary.
- Before editing, state the intended files and the smallest implementation plan.
- After editing, run focused tests first, then the relevant project checks. Report exact commands and outcomes.
- Summarize only decisions, changed paths, verification, risks, and next action. Do not reproduce large logs unless requested.

## Git and review

- Trunk-based development: `main` is the integration branch; use short-lived topic branches.
- Pull requests target `main`; squash merge only. For contributor-authored PRs, the repository owner/maintainer Bhuvanchandra M (`Bhuvanchandram`) is the designated reviewer and approver; request his review where supported by CODEOWNERS.
- Owner-authored PRs: the owner may self-certify the change and merge it without obtaining another person's approval, provided required CI checks pass. GitHub does not allow a PR author to submit a formal approving review on their own PR. If branch protection requires approvals, configure an owner/admin bypass or an explicit owner exemption; do not document this as a formal self-approval review. This is an intentional repository-owner exception, not a general contributor permission.
- Do not force-push or rewrite shared history. Do not merge a PR just because checks pass.
- Link work to a GitHub issue where practical. Keep the PR description factual and include test evidence and data-migration/security implications.

## If context conflicts

The checked-out code, current tests, current GitHub issue/PR state, and explicit user instructions take precedence over this document. If a conflict affects correctness or safety, stop and ask rather than guessing.
