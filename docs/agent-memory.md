# Orvyn / Personal Expense Tracker — Agent Memory

> Purpose: compact, durable context for coding agents. This is not a full specification and may become stale. Verify every implementation detail against the current checkout before acting.

## Product

- Android-first personal expense tracker, built with React Native, Expo, and TypeScript.
- Product/repository is transitioning from the generic name Personal Expense Tracker toward **Orvyn**. Confirm the current naming and branding in the checked-out branch before changing user-facing strings.
- Privacy is a core constraint: users should control their own financial data. The documented design includes local SQLite storage and optional backup to each user's own Supabase project; there should be no developer-operated central financial database or service-role credential in the client.
- Core areas include transactions, categories, payment methods, reports, profile/settings, and bill splitting. Split logic must keep other participants' shares separate from the user's personal expense totals.
- Android is the first-class platform. Do not introduce iOS-specific complexity unless the task requires it.

## Stack and commands

The repository's last inspected `main` snapshot (README/package manifest) described Expo SDK 54, React Native 0.81.5, React 19.1, TypeScript ~5.9, Expo Router ~6, expo-sqlite ~16, Jest/jest-expo ~29/54, ESLint 9, and Prettier 3.6. **These are a historical baseline, not guaranteed versions on every branch.** Read the current `package.json`, lockfile, `app.json`, and relevant source before making version or architecture assumptions.

Common scripts in that snapshot:
- `npm run typecheck`
- `npm run lint`
- `npm test`
- `npm run format:check`
- `npx expo-doctor`

Use the repository's current scripts; do not assume a script exists without checking `package.json`. Node.js 22 was the documented development baseline.

## Data, privacy, and security invariants

- Never log or commit transaction descriptions, amounts, account identifiers, credentials, access tokens, Supabase keys, or signing keys.
- Never store payment card numbers. Payment labels/nicknames are not card credentials.
- Keep Supabase user-owned: use the user's project URL and public/anon key with appropriate Row Level Security. Never put a service-role key in a mobile app.
- Backups and restore must preserve ownership isolation and avoid silent data loss. Treat schema changes as migrations; provide backward compatibility or an explicit migration path.
- Split records must not inflate ordinary personal expense totals or reports. Only the user's own share belongs in ordinary personal transactions, according to the documented model; verify actual current schema and implementation before changing it.
- Use secure storage for secrets where supported. Avoid adding permissions unless a concrete feature requires them.

## Engineering and collaboration decisions

- Branching: trunk-based; `main` is the integration branch, short-lived topic branches for work.
- PRs target `main`; squash merge only. Bhuvanchandra M (`Bhuvanchandram`) is the repository owner and designated reviewer/approver for contributor-authored PRs. For owner-authored PRs, the owner may self-certify and merge without another person's approval if required CI passes. GitHub does not permit a PR author to submit a formal approving review on their own PR; implement the owner exception through branch-protection/ruleset bypass or an explicit exemption, not a fictitious self-approval review.
- Production release requires manual maintainer approval.
- Never merge, release, deploy, or alter production settings without explicit approval.
- Keep CI/DevOps changes free of paid services and unexpected billing. Prefer GitHub-hosted capabilities and open-source tooling, but verify current plan limits before enabling features.
- GitHub Issues are the source of truth for bugs and feature requests. Search for an existing issue before creating duplicates.
- Preserve user work and never use destructive Git commands as a shortcut.

## Known repository / DevOps context (last verified in the prior working session)

- Repository: `Bhuvanchandram/personal-expense-tracker`.
- Phase 1 governance PR #14: `chore/devops-governance` → `main`, previously observed open and unmerged.
- Phase 2 quality/security PR #15: `ci/phase-2-quality-gates` → `main`, previously observed open and unmerged; its latest reported head was `de42ed1b96a1de2d0f24a4e8564fda75f5edea85`.
- The latest reported Actions run for Phase 2 showed typecheck, tests, lint, and format checks passing, while `npm audit --audit-level=high` failed.
- A dry-run of `npm audit fix --dry-run` indicated a safe node-forge update, while several remaining advisories would require potentially breaking Expo/Jest/React Native dependency changes. This is historical evidence only: rerun audit on the current branch before deciding.
- Never use `npm audit fix --force`. Prefer targeted, reviewed dependency updates and validate Expo compatibility.
- Earlier release review found RC tags incorrectly represented as stable releases and releases not consistently based on reviewed `main` commits. Verify current release state before acting; do not move/delete existing tags casually.
- The previous working session used a separate Phase 2 worktree and a V6 feature worktree. Those local paths are not guaranteed to exist in another agent environment.

## Working method

1. Confirm branch, clean/dirty state, current issue, and target behavior.
2. Read only relevant source, tests, migrations, and direct dependencies.
3. Write a brief plan with files to change and risks.
4. Implement the narrowest coherent patch.
5. Add/update tests for behavior and regressions, especially data ownership, split calculations, migrations, and backup/restore.
6. Run focused tests, then typecheck/lint/format/tests and Expo Doctor as appropriate.
7. Inspect `git diff --check`, `git diff --stat`, and the complete diff. Verify no secrets, unrelated formatting, or generated noise.
8. Commit on the intended topic branch; push and open a PR only when authorized. Report exactly what was and was not done.

## Source of truth order

1. Explicit current user instruction and approval.
2. Current checked-out code, tests, migrations, and manifests.
3. Current GitHub issue/PR/workflow state.
4. This memory and the linked skill.
5. Earlier chat summaries.

If the evidence conflicts or a task risks data loss, security, release integrity, or production impact, stop and clarify.

## Code navigation and context loading

- See [agent-code-map.md](agent-code-map.md) for a targeted route-to-file index and token-efficient inspection protocol.
- Observed main-branch entry points include `app/_layout.tsx` (providers, migration startup and biometric gate), `app/index.tsx` (onboarding/home routing), `app/(tabs)/_layout.tsx` (tabs), and screens under `app/`.
- Observed data/service paths include `src/lib/db.ts` (SQLite helpers), `src/lib/cloudSync.ts` (user-owned Supabase snapshot operations), `supabase/setup.sql` (backup table/RLS), `src/theme/theme.tsx` (theme), and `src/config.ts` (Orvyn identity constants). Verify exact paths on the active branch.
- `docs/PROJECT_MASTER_HANDOFF.txt` is the detailed product specification. Load it only when requirements or architecture are in scope; do not include it by default for routine coding tasks.
- The root README and V4 implementation note describe manual full-snapshot Supabase backup/restore, not continuous background sync. Restore replaces local data. Treat these as historical docs and verify the current implementation before modifying this behavior.
- Important: the previously inspected `main` snapshot had some documentation that still used the generic product name while `src/config.ts` defined `Orvyn`. Resolve branding from the active source/config and current product-owner instruction, not by bulk-replacing strings.
