# AGENTS.md — Orvyn (Personal Expense Tracker)

Guidance for AI coding agents working in this repository.

## Product & Philosophy

**Orvyn** ("Own Every Rupee.") is a local-first, privacy-first, offline-capable personal expense tracker for Android (with secondary web support).

- **Local-first storage:** SQLite (`expenses-v1.db`) via `expo-sqlite` is the source of truth on-device.
- **No developer backend:** Cloud backup (`src/lib/cloudSync.ts`, `supabase/setup.sql`) is strictly opt-in and connects to the **user's own** Supabase project using their anon/publishable key and Auth account. Never add a central database, analytics SDK, ad SDK, or service-role key.
- **Simplicity first:** Logging an expense should take seconds. Do not add income tracking, investments, loans, banking integrations, or complex budgeting systems without explicit product approval.

## Tech Stack & Required Toolchain

| Layer                    | Technology / Version                                                                        |
| ------------------------ | ------------------------------------------------------------------------------------------- |
| Framework                | Expo SDK `~54.0.0`, React Native `0.81.5`, React `19.1.0`                                   |
| Language                 | TypeScript `~5.9.0` (`strict: true`, path alias `@/*` -> `src/*`)                           |
| Navigation               | Expo Router `~6.0.0` (typed routes enabled)                                                 |
| JS Engine / Arch         | Hermes (`hermesEnabled=true`), New Architecture (`newArchEnabled=true`)                     |
| Local DB                 | SQLite via `expo-sqlite` (`expenses-v1.db`, WAL + foreign keys)                             |
| Optional Cloud DB        | User-owned Supabase (Auth + PostgREST + RLS, schema in `supabase/setup.sql`)                |
| Secure Storage / Lock    | `expo-secure-store`, `expo-local-authentication` (biometric gate in `app/_layout.tsx`)      |
| Icons / Vector / Capture | `@expo/vector-icons/Ionicons`, `react-native-svg`, `react-native-view-shot`, `expo-sharing` |
| Build Toolchain          | Node.js `22` LTS (CI), npm (`package-lock.json`), JDK `17` (Temurin), Gradle `8.14.3`       |
| Android SDK              | `compileSdk` / `targetSdk` 36, `build-tools;36.0.0`, `ndk;27.1.12297006`, `platform-tools`  |
| Quality Tooling          | Jest `~29.7.0` (`jest-expo`), ESLint `^9` (`eslint-config-expo`), Prettier `^3.6.0`         |

### Local Environment Notes (Windows)

- Release builds require **JDK 17** (`JAVA_HOME`), **not** Java 25.
- `ANDROID_HOME` should point to `%LOCALAPPDATA%\Android\Sdk` (with `platform-tools`, `platforms;android-36`, `build-tools;36.0.0`, `ndk;27.1.12297006`).
- No `.env` file is required for local-only development or builds.

## Repository Layout

- `app/` — Expo Router screens and layouts (`_layout.tsx` wraps SQLite + theme + `BiometricGate`).
  - `(tabs)/` — `home.tsx`, `history.tsx`, `reports.tsx`, `profile.tsx`
  - `expense/add.tsx`, `split.tsx`, `split-events.tsx`, `split-event/[id].tsx`, `cloud-sync.tsx`, `settings.tsx`, `onboarding.tsx`, `reports/`
- `src/` — Domain logic, database layer, UI primitives, theme, config.
  - `database/schema.ts` — Idempotent, additive SQLite migrations and default seeds.
  - `lib/db.ts` — Core CRUD for settings, categories, payment methods, transactions, quick add.
  - `lib/split.ts`, `lib/split2.ts`, `lib/split2-db.ts` — Split 1.0 and Split 2.0 event ledger and pure allocation/settlement engine.
  - `lib/types.ts` — Currency config, minor-unit parsing/formatting (`parseAmount`, `formatMoney`).
  - `lib/csv.ts`, `lib/cloudSync.ts` — CSV export and manual Supabase snapshot backup/restore.
  - `components/ui.tsx`, `components/ReportDetail.tsx` — Shared themed components and local SVG payment marks (`src/components/paymentMarks.ts`).
- `android/` — Committed native Android project (non-CNG). Keep `app.json` and `android/` changes consistent.
- `supabase/setup.sql` — Per-user Supabase table and RLS policy setup.
- `.github/workflows/` — `ci.yml` (typecheck, test, lint), `android-build.yml` (signed APK release), `pages.yml`.
- `docs/` — Product specs and history (`SPLIT-2.0-SPEC.md`, `ROADMAP.md`, `PROJECT_MASTER_HANDOFF.txt`, etc.). Note: `docs/SECURITY_AND_LIMITATIONS.md` is stale from V2 (biometric app lock and optional Supabase backup are implemented).

## Core Commands

```bash
npm ci                    # Install pinned dependencies from package-lock.json
npm run typecheck         # TypeScript strict check (tsc --noEmit)
npm run lint              # ESLint check
npm test                  # Jest unit tests (--runInBand)
npm run format:check      # Prettier check
npx expo-doctor           # Expo dependency & config diagnostics
```

For local Android release builds (requires `ANDROID_UPLOAD_*` env vars per `android/app/build.gradle`):

```bash
cd android
./gradlew :app:assembleRelease
```

For local development builds without EAS:

```bash
npx expo run:android
```

## Critical Invariants & Guardrails

1. **Preserve user data & schema:** `expenses-v1.db` migrations in `src/database/schema.ts` MUST be additive and idempotent. Never drop/recreate `transactions`, `categories`, `payment_methods`, `settings`, `quick_add`, or split tables.
2. **Integer minor units only:** Store and calculate money as positive/non-negative safe integers (`amount_minor`, `share_minor`). Never use floating-point storage for monetary amounts.
3. **Never store sensitive payment data:** Payment methods store display labels, type, bank name, and nickname only — never full card numbers, CVV, PINs, expiry dates, or banking credentials.
4. **No secrets or user data in Git:** Never commit `.keystore` files, signing passwords, Supabase keys, `.env` secrets, or `.db`/CSV exports.
5. **Do not auto-run `npx expo install --fix` or `npm audit fix --force`:** Dependencies are intentionally pinned to the Expo SDK 54 compatibility family.
6. **Build-size discipline:**
   - Import icon families directly (`import Ionicons from '@expo/vector-icons/Ionicons'`), never from the `@expo/vector-icons` barrel (which bundles all 19 `.ttf` fonts, ~3.8 MB wasted).
   - Never import large barrel packages like `simple-icons` (~5.3 MB) when only a few SVG paths are needed; keep static paths inline.
   - Audit native dependencies before adding them; avoid unused autolinked libraries (`expo-document-picker`, `react-native-share`, etc.).
   - Keep Android release optimizations enabled (`reactNativeArchitectures` targeting device ABIs, R8 minification, resource shrinking, `expo.useLegacyPackaging=true` for compressed APK native libs) and verify `android/app/proguard-rules.pro` when changing native modules.

## Verification & Agent Skills

Before finishing any code change, run:

- `npm run typecheck`
- `npm run lint`
- `npm test`

If you change bundling, assets, or dependencies, also verify the Android JS export (`npx expo export --platform android`) and native build when available.

Coding conventions are documented in [CODING_STANDARDS.md](./CODING_STANDARDS.md).

Project skills installed in `.agents/skills/` (from `mattpocock/skills`):

- `tdd` — Red-green-refactor workflow (use for ledger math, parsing, migrations, bug fixes).
- `diagnosing-bugs` — Feedback-loop debugging before forming hypotheses.
- `code-review` — Dual-axis review against `CODING_STANDARDS.md` and spec.
- `grill-with-docs` (with `grilling` & `domain-modeling`) — Design interrogation grounded in docs.
- `improve-codebase-architecture` (with `codebase-design`) — Module/seam analysis.

Issue tracking convention: Local markdown specs in `docs/` (e.g. `docs/SPLIT-2.0-SPEC.md`). No external issue tracker is configured yet.
