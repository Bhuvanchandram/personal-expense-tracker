# Codebase map for coding agents

> Verified against the repository's `main` snapshot at commit `59236e20e29aea7dff8572d88b715288aec3264b` on 31 Dec 2026. This is a navigation index, not proof that a file is unchanged on another branch. Confirm paths and behavior in the active checkout.

## Start here

| Task | First files to inspect | Why |
|---|---|---|
| App startup, providers, DB boot, app lock | `app/_layout.tsx`, `app/index.tsx` | Root providers, SQLite provider/migration startup, biometric gate and initial route |
| Main navigation | `app/(tabs)/_layout.tsx` | Home, History, Reports, Profile tab bar |
| Home totals and quick add | `app/(tabs)/home.tsx`, `src/lib/db.ts` | Dashboard queries and transaction operations |
| Add/edit expense | `app/expense/add.tsx`, `src/lib/db.ts`, `src/lib/types.ts` | Form, validation, payment/category lookup, persistence |
| History, search, delete | `app/(tabs)/history.tsx`, `src/lib/db.ts` | Transaction listing and history actions |
| Reports | `app/(tabs)/reports.tsx`, `src/lib/db.ts` | Report presentation and underlying aggregate queries |
| Profile and settings | `app/(tabs)/profile.tsx`, `app/settings.tsx`, `src/lib/db.ts` | User settings, categories, payment methods, quick-add, export and security controls |
| Bill splitting | `app/split.tsx`, `src/lib/db.ts`, `database/schema.ts` | Split UI and allocation persistence; inspect actual migration before schema changes |
| Cloud backup/restore | `app/cloud-sync.tsx`, `src/lib/cloudSync.ts`, `supabase/setup.sql` | UI, Supabase auth/snapshot logic, user-owned table and RLS |
| Theme and reusable UI | `src/theme/theme.tsx`, `src/components/ui.tsx` | Shared theme provider/hooks and reusable components (verify exact paths) |
| App identity | `src/config.ts`, `app.json` | Product display constants versus Expo app/package configuration |
| Product requirements | `docs/PROJECT_MASTER_HANDOFF.txt` | Full product scope and approved architecture |
| Known limitations / validation | `docs/V4-IMPLEMENTATION-AND-TEST-STATUS.md`, `docs/SECURITY_AND_LIMITATIONS.md` | Historical implementation status and caveats; verify current state |

## Observed architecture

- Expo Router route files live under `app/`; the route tree is the UI/navigation layer.
- `app/_layout.tsx` wraps the app in SQLite and theme providers and invokes the database migration entry point.
- `app/index.tsx` routes first-time users to onboarding and configured users to the home tab.
- Screens call typed/helper functions from `src/lib/db.ts` for SQLite operations rather than placing all SQL in screen components.
- Shared theme logic is under `src/theme/`; shared UI primitives are under `src/components/`.
- The Supabase backup page is `app/cloud-sync.tsx`; its service is `src/lib/cloudSync.ts`; the SQL setup is `supabase/setup.sql`.
- Product name constants are in `src/config.ts`; Expo application identity is configured separately in `app.json`.

## Navigation rules

- Use this table to choose the first file, not as a reason to read every listed file.
- Follow imports from the relevant screen to the exact helper/service it calls.
- For a database change, inspect schema/migration code, affected query helpers, all affected callers, and tests. Do not infer schema from UI labels.
- For a calculation change, inspect the pure calculation path and tests before screen styling.
- For a UI-only change, avoid reading database internals unless the UI behavior depends on them.
- If a listed file does not exist in the current checkout, search the repository for the imported symbol and update your understanding; do not create a duplicate module based on this map.

## Token budget protocol

Default target: **smallest useful context, not a fixed token count**.

1. Read `AGENTS.md` and this map. Do not read the full master handoff unless the task changes product requirements or architecture.
2. Search the exact symbol, route, error, or SQL table. Open at most the directly relevant implementation and its direct dependency/caller first.
3. Read tests only for the behavior being changed, plus adjacent regression tests.
4. Expand to a wider call graph only when the change crosses module boundaries, alters persistence/security, or tests expose hidden coupling.
5. Never dump whole directories, lockfiles, generated files, or complete CI logs into the prompt. Use targeted excerpts and summaries.
6. Before editing, list the files expected to change. If scope expands, explain why.
7. Stop reading once the acceptance criteria, data flow, and regression surface are understood.
8. After editing, report only changed files, key behavior, exact checks and outcomes, and unresolved risks.

Do not claim this protocol guarantees a token count. It is a disciplined default; task complexity and agent tooling determine actual usage.
